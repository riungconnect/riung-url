<script setup lang="ts">
// Riung Connect: minimal shell for the login page; the upstream default layout keeps Sink's marketing nav.
const { title, homepage, upstream, license, github } = useAppConfig()
</script>

<template>
  <div class="flex min-h-svh flex-col overflow-x-clip">
    <header
      class="
        mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-6
        pt-[calc(1rem+env(safe-area-inset-top))] pb-4
      "
    >
      <a
        :href="homepage"
        :title="title"
        :aria-label="$t('layouts.links.home_aria_label')"
        class="flex items-center space-x-2"
      >
        <img
          src="/sink.png"
          :alt="`${title} Logo`"
          width="32"
          height="32"
          class="size-8 rounded-full"
        >
        <span class="text-xl font-black">{{ title }}</span>
      </a>
      <div class="flex items-center gap-2">
        <SwitchLanguage />
        <SwitchTheme />
      </div>
    </header>

    <main id="main-content" tabindex="-1" class="flex flex-1 flex-col">
      <slot />
    </main>

    <!-- AGPL-3.0 credit and source link: this app is a modified version of Sink. Keep them. -->
    <footer
      class="
        px-6 pt-4 pb-[calc(1.5rem+env(safe-area-inset-bottom))] text-center
        text-xs text-muted-foreground
      "
    >
      {{ $t('layouts.footer.powered_by') }}
      <a
        :href="upstream" target="_blank" rel="noopener noreferrer" class="
          underline underline-offset-2
          hover:text-foreground
        "
      >Sink</a>
      ·
      <a
        :href="license" target="_blank" rel="noopener noreferrer" class="
          underline underline-offset-2
          hover:text-foreground
        "
      >AGPL-3.0</a>
      ·
      <a
        :href="github" target="_blank" rel="noopener noreferrer" class="
          underline underline-offset-2
          hover:text-foreground
        "
      >{{ $t('layouts.footer.source') }}</a>
    </footer>
  </div>
</template>
