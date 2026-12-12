// Ouverture d'un aperçu (PreviewDialog, posé dans le layout) en ajoutant ?preview_dialog=<type>:<id> à l'URL.
// L'ajout se fait par un push : le bouton retour du téléphone retire le paramètre et ferme l'aperçu.
export const PreviewDialogHelpers = {
  methods: {
    openPreviewDialog (type, id) {
      this.$router.push({
        path: this.$route.path,
        query: { ...this.$route.query, preview_dialog: `${type}:${id}` },
        hash: this.$route.hash
      })
    },

    // Clic sur un vrai lien (<a href> vers la page de la ressource, suivi par les robots d'indexation) :
    // un clic simple ouvre l'aperçu à la place de la page ; avec Ctrl, Cmd, Maj ou Alt, le navigateur suit le lien
    // (nouvel onglet…). Annuler l'événement suffit à bloquer la navigation : vue-router ignore les clics annulés.
    previewLinkClick (event, type, id) {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || (event.button !== undefined && event.button !== 0)) {
        return
      }
      event.preventDefault()
      this.openPreviewDialog(type, id)
    }
  }
}
