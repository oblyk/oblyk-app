<template>
  <div>
    <div
      class="oblyk-markdown-text-area"
      v-html="markedText"
    />
    <div
      v-if="!showMore && textIsTooLong"
      class="oblyk-markdown-show-more"
    >
      <small
        class="font-weight-medium hoverable text-blue-darken-1"
        @click="showMore = true"
      >
        {{ $t('actions.readMore') }}
      </small>
    </div>
  </div>
</template>

<script>
import { marked } from 'marked'

// The texts are written by the users: HTML is displayed as text, and links only lead to web pages, e-mails or phones.
// A character reference (`&#58;`) before the first slash could hide another protocol: such a link is refused.
const SAFE_URL = /^(https?:|mailto:|tel:|[^:&]*([/?#]|$))/i
const escapeHtml = html => html.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

class SafeRenderer extends marked.Renderer {
  html (html) {
    return escapeHtml(html)
  }

  link (href, title, text) {
    return SAFE_URL.test(href || '') ? super.link(href, title, text) : text
  }

  image (href, title, text) {
    return SAFE_URL.test(href || '') ? super.image(href, title, text) : escapeHtml(text)
  }
}

export default {
  name: 'MarkdownText',
  props: {
    text: {
      type: String,
      required: true
    },
    truncate: {
      type: Number,
      default: null
    }
  },

  data () {
    return {
      showMore: false
    }
  },

  computed: {
    textIsTooLong () {
      return this.truncate !== null && this.text.length > this.truncate
    },

    markedText () {
      let text = this.text
      if (this.textIsTooLong && !this.showMore) {
        text = this.text.substring(0, this.truncate).split(' ')
        text.pop()
        text = text.join(' ')
        text = `${text}...`
      }
      return marked.parse(text, { breaks: true, renderer: new SafeRenderer() })
    }
  }
}
</script>

<style lang="scss">
.oblyk-markdown-text-area {
  h1 { font-size: 1.3em }
  h2 { font-size: 1.2em }
  h3 { font-size: 1.1em }
  h4 { font-size: 1em }
  table {
    width: 100%;
    margin-bottom: 0.5em;
    border-collapse: collapse;
    border-style: solid;
    border-color: rgba( 150, 150, 150, 0.2);
    border-width: 1px;
    th {
      padding: 1px 5px;
      border-bottom-style: solid;
      border-color: rgba( 150, 150, 150, 0.2);
      border-width: 2px;
    }
    td {
      padding: 1px 5px;
      border-bottom-style: solid;
      border-color: rgba( 150, 150, 150, 0.2);
      border-width: 1px;
    }
  }
  p {
    margin-bottom: 0.2em;
  }
  *:last-child {
    margin-bottom: 0;
    padding-bottom: 0;
  }
  img {
    max-width: 100%;
  }
  ul, ol {
    padding-left: 24px;
  }
  ul li:has(input[type="checkbox"]) {
    list-style: none;
  }
  ul:has(li input[type="checkbox"]) {
    padding-left: 12px;
  }
  ul {
    margin-bottom: 0.2em;
  }
}
</style>
