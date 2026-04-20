import math

import torch
import torch.nn as nn
import torch.nn.functional as F


class DNAConv(nn.Module):
    def __init__(self):
        super().__init__()
        self.encoder = nn.Sequential(
            nn.Conv1d(2, 16, kernel_size=15, stride=2, padding=7), 
            nn.BatchNorm1d(16),
            nn.ReLU(),
            nn.Conv1d(16, 32, kernel_size=15, stride=2, padding=7),
            nn.BatchNorm1d(32),
            nn.ReLU(),
        )
        # Change out_channels from 1 to 3
        self.decoder = nn.Conv1d(32, 3, kernel_size=1) 
    def forward(self, x):
        x = self.encoder(x)
        x = self.decoder(x)
        x = torch.nn.functional.interpolate(x, size=1683551, mode="linear", align_corners=False)
        return x



class MendelianCNN(nn.Module):
    def __init__(self):
        super().__init__()
        self.encoder = nn.Sequential(
            nn.Conv1d(2, 16, kernel_size=3, padding=1),
            nn.BatchNorm1d(16),
            nn.ReLU(),
            nn.Conv1d(16, 32, kernel_size=3, padding=1),
            nn.BatchNorm1d(32),
            nn.ReLU(),
        )
        # Change out_channels from 1 to 3
        self.decoder = nn.Conv1d(32, 3, kernel_size=1) 
    def forward(self, x):
        x = self.encoder(x)
        x = self.decoder(x)
        return x


class DoubleConv(nn.Module):
    def __init__(self, in_channels, out_channels):
        super().__init__()
        self.net = nn.Sequential(
            nn.Conv1d(in_channels, out_channels, kernel_size=3, padding=1),
            nn.BatchNorm1d(out_channels),
            nn.ReLU(inplace=True),
            nn.Conv1d(out_channels, out_channels, kernel_size=3, padding=1),
            nn.BatchNorm1d(out_channels),
            nn.ReLU(inplace=True),
        )

    def forward(self, x):
        return self.net(x)


class Down(nn.Module):
    def __init__(self, in_channels, out_channels):
        super().__init__()
        self.pool_conv = nn.Sequential(
            nn.MaxPool1d(kernel_size=2, stride=2),
            DoubleConv(in_channels, out_channels),
        )

    def forward(self, x):
        return self.pool_conv(x)


class Up(nn.Module):
    def __init__(self, in_channels, out_channels):
        super().__init__()
        self.up = nn.ConvTranspose1d(in_channels, in_channels // 2, kernel_size=2, stride=2)
        self.conv = DoubleConv(in_channels, out_channels)

    def forward(self, x1, x2):
        x1 = self.up(x1)
        diff = x2.size()[2] - x1.size()[2]
        x1 = F.pad(x1, [diff // 2, diff - diff // 2])
        x = torch.cat([x2, x1], dim=1)
        return self.conv(x)


class MendelianUNet(nn.Module):
    def __init__(self):
        super().__init__()
        self.inc = DoubleConv(2, 16)
        self.down1 = Down(16, 32)
        self.down2 = Down(32, 64)
        self.up1 = Up(64, 32)
        self.up2 = Up(32, 16)
        self.outc = nn.Conv1d(16, 3, kernel_size=1)

    def forward(self, x):
        x1 = self.inc(x)
        x2 = self.down1(x1)
        x3 = self.down2(x2)
        x = self.up1(x3, x2)
        x = self.up2(x, x1)
        logits = self.outc(x)
        return logits


class PositionalEncoding(nn.Module):
    def __init__(self, d_model, max_len=5000):
        super().__init__()
        pe = torch.zeros(max_len, d_model)
        position = torch.arange(0, max_len, dtype=torch.float).unsqueeze(1)
        div_term = torch.exp(torch.arange(0, d_model, 2).float() * (-math.log(10000.0) / d_model))
        pe[:, 0::2] = torch.sin(position * div_term)
        pe[:, 1::2] = torch.cos(position * div_term)
        self.register_buffer("pe", pe.unsqueeze(0))

    def forward(self, x):
        x = x + self.pe[:, : x.size(1), :]
        return x


class MendelianTransformer(nn.Module):
    def __init__(self, d_model=64, nhead=4, num_layers=2, window_size=1024):
        super().__init__()
        self.window_size = window_size
        self.embedding = nn.Linear(2, d_model)
        self.pos_encoder = PositionalEncoding(d_model, max_len=window_size)

        encoder_layers = nn.TransformerEncoderLayer(
            d_model=d_model,
            nhead=nhead,
            dim_feedforward=d_model * 4,
            batch_first=True,
            dropout=0.1,
        )
        self.transformer_encoder = nn.TransformerEncoder(encoder_layers, num_layers=num_layers)

        self.classifier = nn.Sequential(
            nn.Linear(d_model, 32),
            nn.ReLU(),
            nn.Linear(32, 3),
        )

    def forward(self, x):
        x = x.transpose(1, 2)
        x = self.embedding(x)
        x = self.pos_encoder(x)
        x = self.transformer_encoder(x)

        center_idx = self.window_size // 2
        center_token = x[:, center_idx, :]
        logits = self.classifier(center_token)
        return logits


class MendelianMambaBlock(nn.Module):
    def __init__(self, d_model=64, d_state=16, expand=2):
        super().__init__()
        self.d_inner = expand * d_model
        self.in_proj = nn.Linear(d_model, self.d_inner * 2)
        
        # Local spatial feature extraction
        self.conv1d = nn.Conv1d(
            in_channels=self.d_inner,
            out_channels=self.d_inner,
            kernel_size=5,
            padding=2,
            groups=self.d_inner,
        )

        # Sequence scanning mechanism
        self.scan = nn.GRU(
            input_size=self.d_inner,
            hidden_size=self.d_inner,
            num_layers=1,
            batch_first=True,
            bidirectional=True,
        )

        self.out_proj = nn.Linear(self.d_inner * 2, d_model)

    def forward(self, x):
        batch, seq_len, _ = x.shape
        
        x_and_res = self.in_proj(x)
        x_proj, res = x_and_res.chunk(2, dim=-1)
        
        # Combine local features
        x_conv = x_proj.transpose(1, 2)
        x_conv = self.conv1d(x_conv)[:, :, :seq_len]
        x_act = F.silu(x_conv.transpose(1, 2))

        # Apply bidirectional scanning
        y_combined, _ = self.scan(x_act)

        # Output projection and residual connection
        out = self.out_proj(y_combined) * F.silu(res)
        return out


class MendelianSSM(nn.Module):
    def __init__(
        self,
        in_channels=2,
        hidden_channels=64,
        num_blocks=3,
        kernel_size=3,
        mlp_expansion=2,
        num_classes=3,
        window_size=1024,
        dropout=0.1,
    ):
        super().__init__()

        self.window_size = window_size
        self.center_idx = window_size // 2
        self.num_classes = num_classes

        self.input_proj = nn.Conv1d(in_channels, hidden_channels, kernel_size=1)
        self.ln_input = nn.LayerNorm(hidden_channels)

        self.ssm_blocks = nn.ModuleList(
            [
                MendelianMambaBlock(
                    d_model=hidden_channels,
                    expand=mlp_expansion,
                )
                for _ in range(num_blocks)
            ]
        )

        self.ln_output = nn.LayerNorm(hidden_channels)
        self.dropout = nn.Dropout(dropout)
        self.classifier = nn.Sequential(
            nn.Linear(hidden_channels, hidden_channels // 2),
            nn.SiLU(),
            nn.Dropout(dropout),
            nn.Linear(hidden_channels // 2, num_classes),
        )

    def forward(self, x):
        channels, seq_len = x.shape[1], x.shape[2]
        assert seq_len == self.window_size, f"Expected seq_len={self.window_size}, got {seq_len}"
        assert channels == 2, f"Expected 2 input channels (Father, Mother), got {channels}"

        x = self.input_proj(x)
        x = x.transpose(1, 2)
        x = self.ln_input(x)

        for ssm_block in self.ssm_blocks:
            x = ssm_block(x) + x 

        x = self.ln_output(x)

        center_repr = x[:, self.center_idx, :]
        center_repr = self.dropout(center_repr)
        logits = self.classifier(center_repr)
        return logits
