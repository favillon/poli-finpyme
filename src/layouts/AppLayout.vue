<template>
  <div class="layout">
    <AppSidebar />

    <div class="layout__principal">
      <TopbarCuenta />

      <main class="layout__contenido">
        <RouterView />
      </main>
    </div>
  </div>
</template>

<script setup>
import AppSidebar from '@/components/AppSidebar.vue'
import TopbarCuenta from '@/components/TopbarCuenta.vue'
import { useInactividad } from '@/composables/useInactividad'

useInactividad()
</script>
