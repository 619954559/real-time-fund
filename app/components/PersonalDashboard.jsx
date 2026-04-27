'use client';

const moneyText = (value, masked = false) => {
  if (masked) return '***';
  if (value == null || !Number.isFinite(Number(value))) return '--';
  return `¥${Number(value).toFixed(2)}`;
};

const signedMoneyText = (value, masked = false) => {
  if (masked) return '***';
  if (value == null || !Number.isFinite(Number(value))) return '--';
  const n = Number(value);
  return `${n >= 0 ? '+' : '-'}¥${Math.abs(n).toFixed(2)}`;
};

const percentText = (value, masked = false) => {
  if (masked) return '***';
  if (value == null || !Number.isFinite(Number(value))) return '--';
  const n = Number(value);
  return `${n >= 0 ? '+' : ''}${n.toFixed(2)}%`;
};

const trendClass = (value, masked = false) => {
  if (masked || value == null || !Number.isFinite(Number(value)) || Number(value) === 0) return '';
  return Number(value) > 0 ? 'up' : 'down';
};

function MetricCard({ label, value, sub, tone, wide = false }) {
  return (
    <div className={`personal-metric-card ${wide ? 'wide' : ''}`}>
      <span className="personal-metric-label">{label}</span>
      <strong className={tone || ''}>{value}</strong>
      {sub && <span className="personal-metric-sub">{sub}</span>}
    </div>
  );
}

export default function PersonalDashboard({
  summary,
  groupRows = [],
  currentScopeName = '全部',
  masked = false,
}) {
  if (!summary) return null;

  return (
    <section className="personal-dashboard glass" aria-label="个人投资总览">
      <div className="personal-section-head">
        <div>
          <h2>个人投资总览</h2>
          <p>{currentScopeName} · {summary.holdingFundCount || 0} 只持仓基金</p>
        </div>
        <span className="personal-scope-pill">{summary.scopeLabel || currentScopeName}</span>
      </div>

      <div className="personal-metric-grid">
        <MetricCard label="当前市值" value={moneyText(summary.marketValue, masked)} />
        <MetricCard label="投入成本" value={moneyText(summary.principal, masked)} />
        <MetricCard
          label="总盈亏"
          value={signedMoneyText(summary.totalProfit, masked)}
          sub={percentText(summary.totalReturnRate, masked)}
          tone={trendClass(summary.totalProfit, masked)}
        />
        <MetricCard
          label="今日盈亏"
          value={signedMoneyText(summary.todayProfit, masked)}
          tone={trendClass(summary.todayProfit, masked)}
        />
      </div>

      {groupRows.length > 0 && (
        <div className="personal-group-strip">
          {groupRows.map((row) => (
            <div className="personal-group-row" key={row.id}>
              <div>
                <strong>{row.name}</strong>
                <span>{row.holdingFundCount || 0} 只持仓</span>
              </div>
              <div>
                <strong>{moneyText(row.marketValue, masked)}</strong>
                <span className={trendClass(row.totalProfit, masked)}>
                  {signedMoneyText(row.totalProfit, masked)} / {percentText(row.totalReturnRate, masked)}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
