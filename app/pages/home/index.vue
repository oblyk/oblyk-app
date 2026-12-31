<template>
  <div />
</template>

<script>
// The dashboard is displayed on `/`. Links to `/home` exist outside the site and in the history of the browsers.
definePageMeta({
  inBackStack: false,
  middleware: () => navigateTo('/', { redirectCode: 301 })
})

export default {}
</script>
