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

function MiniStat({ label, value, tone, sub }) {
  return (
    <div className="dca-mini-stat">
      <span>{label}</span>
      <strong className={tone || ''}>{value}</strong>
      {sub && <em>{sub}</em>}
    </div>
  );
}

export default function DcaInsightPanel({
  summary,
  masked = false,
  onOpenPlan,
  onOpenHistory,
}) {
  if (!summary) return null;

  const rows = summary.rows || [];
  const alerts = summary.alerts || [];

  return (
    <section className="dca-insight-panel glass" aria-label="定投中心">
      <div className="personal-section-head">
        <div>
          <h2>定投中心</h2>
          <p>{summary.scopeLabel || '当前范围'} · 计划、待确认、已执行与收益归因</p>
        </div>
        <span className="personal-scope-pill">{summary.enabledPlanCount || 0} 个启用计划</span>
      </div>

      <div className="dca-mini-grid">
        <MiniStat label="预计月投入" value={moneyText(summary.monthlyPlannedAmount, masked)} />
        <MiniStat label="未来30天" value={moneyText(summary.next30DaysAmount, masked)} />
        <MiniStat label="已投本金" value={moneyText(summary.executedPrincipal, masked)} />
        <MiniStat
          label="定投浮盈亏"
          value={signedMoneyText(summary.dcaProfit, masked)}
          sub={percentText(summary.dcaReturnRate, masked)}
          tone={trendClass(summary.dcaProfit, masked)}
        />
        <MiniStat label="待确认" value={moneyText(summary.pendingAmount, masked)} sub={`${summary.pendingCount || 0} 笔`} />
      </div>

      {alerts.length > 0 && (
        <div className="dca-alert-list">
          {alerts.slice(0, 5).map((item) => (
            <div className={`dca-alert ${item.level || 'info'}`} key={item.key}>
              <strong>{item.title}</strong>
              <span>{item.message}</span>
            </div>
          ))}
        </div>
      )}

      {rows.length === 0 ? (
        <div className="dca-empty-state">
          <strong>当前范围还没有定投计划或定投记录</strong>
          <span>可以在基金卡片的持仓操作里添加定投计划，执行后会自动沉淀为定投收益归因。</span>
        </div>
      ) : (
        <div className="dca-table-wrap scrollbar-x-styled">
          <table className="dca-table">
            <thead>
              <tr>
                <th>基金</th>
                <th>计划</th>
                <th>状态</th>
                <th>已投</th>
                <th>当前估值</th>
                <th>定投盈亏</th>
                <th>策略观察</th>
                <th>操作</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.key}>
                  <td>
                    <div className="dca-fund-cell">
                      <strong>{row.fundName || row.code}</strong>
                      <span>#{row.code}</span>
                    </div>
                  </td>
                  <td>
                    <div className="dca-stack-cell">
                      <strong>{row.planText}</strong>
                      <span>下次 {row.nextDate || '--'} · 最近 {row.lastDate || '--'}</span>
                    </div>
                  </td>
                  <td>
                    <span className={`dca-status-pill ${row.statusTone || ''}`}>{row.statusText}</span>
                    {row.isEstimated && <span className="dca-estimate-note">估算</span>}
                  </td>
                  <td>
                    <div className="dca-stack-cell align-right">
                      <strong>{moneyText(row.principal, masked)}</strong>
                      <span>{row.executedCount || 0} 次 · 均价 {masked ? '***' : row.avgCostText}</span>
                    </div>
                  </td>
                  <td>{moneyText(row.currentValue, masked)}</td>
                  <td>
                    <div className="dca-stack-cell align-right">
                      <strong className={trendClass(row.profit, masked)}>{signedMoneyText(row.profit, masked)}</strong>
                      <span className={trendClass(row.returnRate, masked)}>{percentText(row.returnRate, masked)}</span>
                    </div>
                  </td>
                  <td>
                    <div className="dca-strategy-text">{row.strategyText || '--'}</div>
                  </td>
                  <td>
                    <div className="dca-row-actions">
                      {onOpenPlan && (
                        <button type="button" className="dca-link-button" onClick={() => onOpenPlan(row)}>
                          计划
                        </button>
                      )}
                      {onOpenHistory && (
                        <button type="button" className="dca-link-button" onClick={() => onOpenHistory(row)}>
                          记录
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <p className="dca-footnote">
        定投收益按已确认的定投买入记录估算；如果同一基金同时存在手动买卖，卖出归因不做 FIFO 精算。
      </p>
    </section>
  );
}
