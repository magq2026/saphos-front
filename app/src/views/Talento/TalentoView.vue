<!-- src/views/Talento/TalentoView.vue -->
<template>
  <AdminLayout>
    <div class="h-full flex flex-col">
      <!-- Page Header -->
      <div class="flex-shrink-0 mb-4 sm:mb-8">
        <h1 class="text-2xl sm:text-3xl font-bold text-gray-900">Dashboard</h1>
        <p class="text-gray-600 mt-1 sm:mt-2 text-sm sm:text-base">Welcome to your admin dashboard</p>
      </div>

      <!-- Stats Grid -->
      <div class="grid grid-cols-1 xs:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6 mb-4 sm:mb-8 flex-shrink-0">
        <StatCard
          v-for="stat in stats"
          :key="stat.name"
          :title="stat.name"
          :value="stat.value"
          :change="stat.change"
          :icon="stat.icon"
          :trend="stat.trend"
        />
      </div>

      <!-- Content Area -->
      <div class="flex-1 grid grid-cols-1 xl:grid-cols-2 gap-4 sm:gap-6 min-h-0">
        <!-- Recent Activity -->
        <div class="bg-white rounded-lg shadow-sm border border-gray-200 flex flex-col h-full">
          <div class="p-4 sm:p-6 border-b border-gray-200 flex-shrink-0">
            <h3 class="text-lg font-semibold text-gray-900">Recent Activity</h3>
          </div>
          <div class="flex-1 overflow-y-auto p-4 sm:p-6">
            <div class="space-y-3 sm:space-y-4">
              <ActivityItem
                v-for="activity in recentActivities"
                :key="activity.id"
                :activity="activity"
              />
            </div>
          </div>
        </div>

        <!-- Quick Stats -->
        <div class="bg-white rounded-lg shadow-sm border border-gray-200 flex flex-col h-full">
          <div class="p-4 sm:p-6 border-b border-gray-200 flex-shrink-0">
            <h3 class="text-lg font-semibold text-gray-900">Quick Stats</h3>
          </div>
          <div class="flex-1 p-4 sm:p-6 overflow-y-auto">
            <div class="space-y-3 sm:space-y-4">
              <div v-for="stat in quickStats" :key="stat.label" class="flex justify-between items-center py-2 border-b border-gray-100 last:border-0">
                <span class="text-gray-600 text-sm sm:text-base">{{ stat.label }}</span>
                <span class="font-semibold text-gray-900 text-sm sm:text-base">{{ stat.value }}</span>
              </div>
            </div>
          </div>
        </div>
        
      </div>
    </div>
  </AdminLayout>
</template>



<script setup>
import AdminLayout from '@/components/layout/AdminLayout.vue'
import StatCard from '@/components/UI/StatCard.vue'
import ActivityItem from '@/components/UI/ActivityItem.vue'

// Icon components (mantener los mismos)
const UsersIcon = {
  template: `
    <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z" />
    </svg>
  `
}

const ShoppingCartIcon = {
  template: `
    <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
    </svg>
  `
}

const CurrencyDollarIcon = {
  template: `
    <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v1m0 6v1m0-1v1" />
    </svg>
  `
}

const ChartBarIcon = {
  template: `
    <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
    </svg>
  `
}

const stats = [
  { name: 'Total Users', value: '12,402', change: '+12%', trend: 'up', icon: UsersIcon },
  { name: 'Revenue', value: '$45,231', change: '+8.2%', trend: 'up', icon: CurrencyDollarIcon },
  { name: 'Orders', value: '1,234', change: '-2.4%', trend: 'down', icon: ShoppingCartIcon },
  { name: 'Conversion', value: '4.5%', change: '+0.7%', trend: 'up', icon: ChartBarIcon },
]

const recentActivities = [
  { id: 1, user: 'John Doe', action: 'placed an order', time: '2 min ago' },
  { id: 2, user: 'Sarah Smith', action: 'created an account', time: '5 min ago' },
  { id: 3, user: 'Mike Johnson', action: 'completed payment', time: '10 min ago' },
  { id: 4, user: 'Emily Davis', action: 'updated profile', time: '15 min ago' },
  { id: 5, user: 'Robert Wilson', action: 'cancelled subscription', time: '20 min ago' },
  { id: 6, user: 'Lisa Brown', action: 'made a purchase', time: '25 min ago' },
  { id: 7, user: 'Michael Taylor', action: 'contacted support', time: '30 min ago' },
]

const quickStats = [
  { label: 'Active Users', value: '8,492' },
  { label: 'Pending Orders', value: '142' },
  { label: 'Total Products', value: '2,847' },
  { label: 'Monthly Sales', value: '$124,847' },
  { label: 'New Customers', value: '324' },
  { label: 'Support Tickets', value: '56' },
]
</script>