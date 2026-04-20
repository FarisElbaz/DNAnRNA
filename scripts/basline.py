import numpy as np
import pgenlib as pg

def load_pgen():
    pgen_path = f"{PGEN_PREFIX}.pgen".encode()
    with pg.PgenReader(pgen_path) as reader:
        v_ct = reader.get_variant_ct()
        s_ct = reader.get_raw_sample_ct()
        print(f"{v_ct:,} variants × {s_ct:,} samples")

        chunk_size = 20000  # tiny to test stability
        chunks = []
        for start in range(0, v_ct, chunk_size):
            end = min(start + chunk_size, v_ct)
            chunk = np.empty((end - start, s_ct), dtype=np.int8, order='C')
            reader.read_range(start, end, chunk)  # variant-major default
            chunks.append(chunk)
            print(f"Chunk {start:,}–{end-1:,} done")

        X = np.vstack(chunks)  # (variants, samples)
        print("Loaded successfully")
        # If needed: X = X.T.copy(order='C') for (samples, variants)
        return X

PGEN_PREFIX = "/mnt/c/Users/elbaz/OneDrive/Documents/GitHub/DNAnRNA/chrom21_data"

X = load_pgen()
print(X.shape) 