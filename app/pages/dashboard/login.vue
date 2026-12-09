<script setup lang="ts">
definePageMeta({
  layout: 'login',
})
</script>

<template>
  <div
    class="
      mx-auto flex w-full max-w-5xl flex-1 flex-col items-center justify-center
      gap-10 px-6 py-12
      md:flex-row md:justify-between md:gap-16
    "
  >
    <!-- Riung Connect: short intro next to the login card. -->
    <div
      class="
        max-w-md text-center
        md:text-left
      "
    >
      <p class="text-sm font-medium text-muted-foreground">
        {{ $t('login.intro.eyebrow') }}
      </p>
      <p class="mt-3 text-3xl font-semibold tracking-tight text-balance">
        {{ $t('login.intro.heading') }}
      </p>
      <p class="mt-4 text-pretty text-muted-foreground">
        {{ $t('login.intro.body') }}
      </p>
    </div>
    <Login />
  </div>
</template>
