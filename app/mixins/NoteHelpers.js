const NOTE_TEXTS = [
  'terrible',
  'ugly',
  'not_outstanding',
  'decent',
  'nice',
  'very_nice',
  'classic'
]

export const NoteHelpers = {
  methods: {
    noteLabel (note) {
      return this.$t(`models.note.${NOTE_TEXTS[note]}`)
    }
  }
}
