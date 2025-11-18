# Professional Components - Ejemplos de uso

## MetricCard

### Básico
```jsx
import { MetricCard } from "@/components/ui/metric-card";
import { Clock } from "lucide-react";

<MetricCard
  icon={<Clock className="w-8 h-8 text-white" />}
  value="1.2h"
  label="Average MTTR"
  change={{ value: -15, period: "vs last week", positive: true }}
  gradient="success"
/>
```

### Con Breakdown
```jsx
import { MetricCard, MetricCardBreakdown } from "@/components/ui/metric-card";
import { Server } from "lucide-react";

<MetricCard
  icon={<Server className="w-8 h-8 text-white" />}
  value="45"
  label="Total Servers"
  gradient="info"
>
  <MetricCardBreakdown
    items={[
      { label: "DEV", value: 18, className: "bg-blue-500 text-white" },
      { label: "STG", value: 15, className: "bg-yellow-500 text-white" },
      { label: "PROD", value: 12, className: "bg-red-500 text-white" }
    ]}
  />
</MetricCard>
```

### Loading State
```jsx
import { MetricCardSkeleton } from "@/components/ui/metric-card";

{loading ? (
  <MetricCardSkeleton />
) : (
  <MetricCard ... />
)}
```

---

## StatusBadge

### Severidades
```jsx
import { StatusBadge } from "@/components/ui/status-badge";

<StatusBadge status="critical">Critical</StatusBadge>
<StatusBadge status="high">High</StatusBadge>
<StatusBadge status="medium">Medium</StatusBadge>
<StatusBadge status="low">Low</StatusBadge>
<StatusBadge status="success">Resolved</StatusBadge>
```

### Con Dot Indicator (pulse)
```jsx
<StatusBadge status="critical" withDot>
  Active Incident
</StatusBadge>
```

### Sin Gradiente (flat)
```jsx
<StatusBadge status="success" gradient={false}>
  Completed
</StatusBadge>
```

### SeverityIndicator (dots)
```jsx
import { SeverityIndicator } from "@/components/ui/status-badge";

<SeverityIndicator severity="critical" showLabel />
// Output: ⬤⬤⬤⬤ Critical

<SeverityIndicator severity="high" />
// Output: ⬤⬤⬤

<SeverityIndicator severity="medium" />
// Output: ⬤⬤
```

### RiskScoreBadge
```jsx
import { RiskScoreBadge } from "@/components/ui/status-badge";

<RiskScoreBadge score={85} size="lg" />
// Output: Very High 85 (con gradiente rojo)

<RiskScoreBadge score={45} />
// Output: Medium 45 (con gradiente amarillo)
```

---

## AvatarStack

### Stack básico
```jsx
import { AvatarStack } from "@/components/ui/avatar-stack";

const users = [
  {
    id: "1",
    displayName: "Carlos Pérez",
    email: "carlos@example.com",
    avatarUrl: "https://...",
    status: "available"
  },
  {
    id: "2",
    displayName: "María García",
    email: "maria@example.com",
    status: "busy"
  },
  // ... más usuarios
];

<AvatarStack users={users} max={5} />
```

### Diferentes tamaños
```jsx
<AvatarStack users={users} size="sm" max={3} />
<AvatarStack users={users} size="md" max={5} />
<AvatarStack users={users} size="lg" max={4} />
```

### Sin tooltips
```jsx
<AvatarStack users={users} showTooltip={false} />
```

### Avatar individual
```jsx
import { SingleAvatar } from "@/components/ui/avatar-stack";

<SingleAvatar
  user={{
    displayName: "Carlos Pérez",
    email: "carlos@example.com",
    avatarUrl: "https://...",
    status: "available",
    role: "Team Lead"
  }}
  size="xl"
  showStatus
  showTooltip
/>
```

---

## Uso en Dashboard (ejemplo completo)

```jsx
import { MetricCard, MetricCardBreakdown } from "@/components/ui/metric-card";
import { StatusBadge } from "@/components/ui/status-badge";
import { AvatarStack } from "@/components/ui/avatar-stack";
import { Clock, CheckCircle, AlertCircle, Server } from "lucide-react";

export default function TeamDashboard({ team }) {
  return (
    <div className="space-y-6">
      {/* Hero Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          icon={<Clock className="w-8 h-8 text-white" />}
          value="1.2h"
          label="Average MTTR"
          change={{ value: -15, period: "vs last week", positive: true }}
          gradient="success"
        />

        <MetricCard
          icon={<CheckCircle className="w-8 h-8 text-white" />}
          value="98.5%"
          label="SLA Compliance"
          change={{ value: 2, period: "vs last month", positive: true }}
          gradient="info"
        />

        <MetricCard
          icon={<AlertCircle className="w-8 h-8 text-white" />}
          value="23"
          label="Active Incidents"
          change={{ value: -8, period: "vs last week", positive: true }}
          gradient="warning"
        />

        <MetricCard
          icon={<Server className="w-8 h-8 text-white" />}
          value="45"
          label="Servers Managed"
          gradient="info"
        >
          <MetricCardBreakdown
            items={[
              { label: "DEV", value: 18, className: "bg-blue-500 text-white" },
              { label: "STG", value: 15, className: "bg-yellow-500 text-white" },
              { label: "PROD", value: 12, className: "bg-red-500 text-white" }
            ]}
          />
        </MetricCard>
      </div>

      {/* Team Members */}
      <div className="flex items-center gap-4">
        <span className="text-gray-400">Team Members:</span>
        <AvatarStack users={team.members} max={5} />
      </div>

      {/* Incidents */}
      <div className="space-y-2">
        <h3 className="text-lg font-semibold text-white">Active Incidents</h3>
        <div className="space-y-2">
          <div className="flex items-center justify-between p-4 bg-[var(--panel)] rounded-lg">
            <div className="flex items-center gap-3">
              <StatusBadge status="critical" withDot>Critical</StatusBadge>
              <span className="text-white">Memory leak in api-prod-1</span>
            </div>
            <AvatarStack users={[assignedUser]} size="sm" />
          </div>
        </div>
      </div>
    </div>
  );
}
```

---

## Variables CSS disponibles

Puedes usar estas variables en cualquier componente custom:

```css
/* Gradientes */
var(--gradient-critical)
var(--gradient-high)
var(--gradient-warning)
var(--gradient-medium)
var(--gradient-success)
var(--gradient-info)

/* Risk Scores */
var(--gradient-risk-low)
var(--gradient-risk-medium)
var(--gradient-risk-high)
var(--gradient-risk-critical)

/* Severidades */
var(--severity-critical)
var(--severity-high)
var(--severity-medium)
var(--severity-low)

/* Status */
var(--status-success)
var(--status-warning)
var(--status-error)
var(--status-info)

/* Spacing */
var(--spacing-xs) hasta var(--spacing-3xl)

/* Typography */
var(--text-xs) hasta var(--text-5xl)

/* Shadows */
var(--shadow-sm) hasta var(--shadow-glow)
```
