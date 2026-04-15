import React from 'react';
import { BarChart, Bar, Tooltip, ResponsiveContainer, YAxis, XAxis } from 'recharts';

// Custom Tooltip for smooth hover with exact SNP index
const CustomTooltip = ({ active, payload }) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    return (
      <div style={{
        backgroundColor: 'rgba(15, 23, 42, 0.95)',
        border: '1px solid #1e293b',
        padding: '12px',
        borderRadius: '8px',
        boxShadow: '0 4px 20px rgba(0, 0, 0, 0.5)',
        color: '#e2e8f0',
        fontFamily: 'system-ui, sans-serif'
      }}>
        <div style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: '#94a3b8', marginBottom: '4px' }}>
          SNP Index
        </div>
        <div style={{ fontSize: '1.25rem', fontWeight: 'bold', color: '#22d3ee' }}>
          {data.idx}
        </div>
        <div style={{ marginTop: '8px', fontSize: '0.85rem' }}>
          Attention: <span style={{ fontFamily: 'monospace' }}>{data.attention.toFixed(4)}</span>
        </div>
      </div>
    );
  }
  return null;
};

export default function ResolvingAmbiguity({ data }) {
  return (
    <div style={{ 
      backgroundColor: '#020617', // tailwind bg-slate-950
      borderRadius: '16px', 
      padding: '24px',
      border: '1px solid #1e293b',
      display: 'flex',
      flexDirection: 'column',
      gap: '24px',
      position: 'relative',
      overflow: 'hidden'
    }}>
      {/* Background Glow */}
      <div style={{
        position: 'absolute',
        top: '10%',
        left: '50%',
        width: '60%',
        height: '80%',
        background: 'radial-gradient(ellipse at center, rgba(34, 211, 238, 0.05), transparent 70%)',
        pointerEvents: 'none',
        transform: 'translateX(-50%)'
      }} />

      {/* Header Info Box */}
      <div style={{
        backgroundColor: 'rgba(15, 23, 42, 0.6)',
        borderLeft: '4px solid #22d3ee',
        padding: '16px 20px',
        borderRadius: '0 8px 8px 0',
        backdropFilter: 'blur(8px)',
        zIndex: 10
      }}>
        <h3 style={{ 
          margin: '0 0 8px 0', 
          color: '#f8fafc',
          fontSize: '1.1rem',
          fontWeight: '600',
          display: 'flex',
          alignItems: 'center',
          gap: '8px'
        }}>
          <div style={{ width: '8px', height: '8px', backgroundColor: '#22d3ee', borderRadius: '50%', boxShadow: '0 0 10px #22d3ee' }} />
          Resolving 1+1 Ambiguity
        </h3>
        <p style={{ 
          margin: 0, 
          color: '#94a3b8', 
          fontSize: '0.9rem',
          lineHeight: '1.6',
          maxWidth: '800px'
        }}>
          Model dynamically shifts attention to neighboring <strong>Linkage Disequilibrium (LD) blocks</strong> to deterministically phase the sequence when the target SNP is heterozygous in both parents.
        </p>
      </div>

      {/* Chart Container */}
      <div style={{ height: '280px', width: '100%', position: 'relative', zIndex: 5 }}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 10, right: 10, left: 10, bottom: 0 }}>
            {/* Hidden Axes (No Grid Lines) entirely for the "skyline" look */}
            <XAxis dataKey="idx" hide={true} />
            <YAxis hide={true} domain={[0, 'dataMax']} />
            <Tooltip 
              content={<CustomTooltip />}
              cursor={{ fill: 'rgba(34, 211, 238, 0.1)' }} 
            />
            <Bar 
              dataKey="attention" 
              fill="#22d3ee" 
              isAnimationActive={true}
              animationDuration={1500}
              radius={[2, 2, 0, 0]}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
