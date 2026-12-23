// Opens a preview (PreviewDialog, placed in the layout) by adding ?preview_dialog=<type>:<id> to the URL.
// It is added with a push: the phone's back button removes the parameter and closes the preview.
export const PreviewDialogHelpers = {
  methods: {
    openPreviewDialog (type, id) {
      this.$router.push({
        path: this.$route.path,
        query: { ...this.$route.query, preview_dialog: `${type}:${id}` },
        hash: this.$route.hash
      })
    },

    // Click on a real link (<a href> to the resource page, followed by search engine crawlers):
    // a plain click opens the preview instead of the page; with Ctrl, Cmd, Shift or Alt, the browser follows the
    // link (new tab…). Preventing the event is enough to block navigation: vue-router ignores prevented clicks.
    previewLinkClick (event, type, id) {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || (event.button !== undefined && event.button !== 0)) {
        return
      }
      event.preventDefault()
      this.openPreviewDialog(type, id)
    }
  }
}
