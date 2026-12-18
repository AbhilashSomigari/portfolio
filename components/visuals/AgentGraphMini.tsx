/** Rootline's pipeline in miniature: alert → agent → five evidence tools →
 *  root cause → human approval. Nodes light in order; data flows on the edges. */
const TOOLS = ['metrics', 'logs', 'traces', 'deploys', 'runbooks']

export function AgentGraphMini({ className }: { className?: string }) {
  const agent = { x: 78, y: 70 }
  const cause = { x: 232, y: 70 }
  const tools = TOOLS.map((label, i) => ({ label, x: 155, y: 18 + i * 26 }))
  const nodes = [
    { label: 'alert', x: 18, y: 70, order: 0 },
    { label: 'agent', ...agent, order: 1 },
    ...tools.map((tool) => ({ ...tool, order: 2 })),
    { label: 'cause', ...cause, order: 3 },
    { label: 'approve', x: 290, y: 70, order: 4 },
  ]
  const edges = [
    `M18,70 L${agent.x},${agent.y}`,
    ...tools.map((tool) => `M${agent.x},${agent.y} C115,${agent.y} 115,${tool.y} ${tool.x},${tool.y}`),
    ...tools.map((tool) => `M${tool.x},${tool.y} C195,${tool.y} 195,${cause.y} ${cause.x},${cause.y}`),
    `M${cause.x},${cause.y} L290,70`,
  ]
  return (
    <svg viewBox="-10 0 328 140" className={className} aria-hidden="true">
      {edges.map((d) => (
        <g key={d}>
          <path d={d} fill="none" stroke="var(--line-strong)" strokeWidth={1} />
          <path d={d} fill="none" stroke="var(--accent)" strokeWidth={1.3} className="flow" opacity={0.7} />
        </g>
      ))}
      {nodes.map((node) => (
        <g key={node.label} transform={`translate(${node.x},${node.y})`}>
          <circle r={node.order === 2 ? 4.5 : 6} className="graph-node" style={{ animationDelay: `${node.order * 0.45}s` }} />
          <text y={node.order === 2 ? -8.5 : 19} textAnchor="middle" className="fill-fg-2 text-[12px] font-medium sm:text-[8.5px]">
            {node.label}
          </text>
        </g>
      ))}
    </svg>
  )
}
