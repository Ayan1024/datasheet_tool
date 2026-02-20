export default function StatsCard({ title, value, icon: Icon, color = 'blue' }) {
  const colorClasses = {
    blue: 'bg-blue-500/20 text-blue-300',
    green: 'bg-green-500/20 text-green-300',
    purple: 'bg-purple-500/20 text-purple-300',
    yellow: 'bg-yellow-500/20 text-yellow-300',
    red: 'bg-red-500/20 text-red-300'
  }

  return (
    <div className="glass rounded-xl p-6 glass-hover">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-medium text-dark-muted uppercase">{title}</h3>
        {Icon && (
          <div className={`p-3 rounded-lg ${colorClasses[color]}`}>
            <Icon className="w-5 h-5" />
          </div>
        )}
      </div>
      <p className="text-3xl font-bold">{value}</p>
    </div>
  )
}
