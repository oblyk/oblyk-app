<template>
  <div
    class="oblyk-video"
    :class="rounded ? 'rounded-sm' : null"
    :style="{ aspectRatio }"
  >
    <!-- Miniature floutée derrière la vidéo : remplit les côtés (vidéos verticales) et garde les contrôles blancs lisibles -->
    <!-- (affichée une fois la miniature chargée ; avant, fond gris semi-transparent) -->
    <div
      v-if="video.thumbnail_url"
      class="oblyk-video-backdrop"
      :class="{ '--loaded': thumbnailLoaded }"
      :style="{ backgroundImage: `url('${video.thumbnail_url}')` }"
    />
    <v-img
      v-if="thumbnail"
      class="oblyk-video-thumbnail"
      :src="video.thumbnail_url"
      @load="thumbnailLoad"
      @error="thumbnailLoaded = true"
    >
      <template #placeholder>
        <div class="d-flex align-center justify-center fill-height">
          <v-progress-circular
            color="grey"
            indeterminate
          />
        </div>
      </template>
    </v-img>
    <video
      ref="videoPlayer"
      class="oblyk-video-player"
      :class="thumbnail ? 'd-none' : null"
      preload="none"
      :poster="thumbnail ? null : video.thumbnail_url"
      playsinline
      :controls="fullScreen"
      :muted="muted"
      @click="pauseVideo"
      @waiting="loading = true"
      @canplay="loading = false"
      @ended="endedVideo"
      @timeupdate="timeUpdate"
      @loadedmetadata="videoMetadataLoaded"
      @durationchange="durationChange"
      @webkitendfullscreen="fullScreen = false"
    >
      <source
        :src="video.oblyk_video.path"
        :type="video.oblyk_video.content_type"
      >
      <p>
        {{ $t('components.video.notSupportVideo') }}
      </p>
    </video>
    <v-slide-y-transition>
      <div
        v-if="(!play || ended) && (thumbnailLoaded || !thumbnail)"
        class="oblyk-video-middle-container"
      >
        <v-btn
          v-if="!ended"
          class="oblyk-video-play-btn"
          theme="dark"
          icon
          variant="text"
          size="x-large"
          @click="playVideo"
        >
          <v-icon size="large">
            {{ mdiPlay }}
          </v-icon>
        </v-btn>
        <div v-if="ended">
          <v-btn
            class="oblyk-video-replay-btn"
            theme="dark"
            variant="text"
            @click="replayVideo"
          >
            <v-icon start>
              {{ mdiReplay }}
            </v-icon>
            {{ $t('actions.replay') }}
          </v-btn>
        </div>
      </div>
    </v-slide-y-transition>
    <div class="oblyk-video-controls d-flex align-center">
      <animate-oblyk-logo
        :animate="loading"
        color="rgb(255,255,255)"
      />
      <v-spacer />
      <v-btn
        icon
        variant="text"
        theme="dark"
        @click="muted = !muted"
      >
        <v-icon>
          {{ muted ? mdiVolumeOff : mdiVolumeHigh }}
        </v-icon>
      </v-btn>
      <v-btn
        icon
        variant="text"
        theme="dark"
        @click="fullScreenVideo"
      >
        <v-icon>
          {{ mdiArrowExpand }}
        </v-icon>
      </v-btn>
    </div>
    <div
      v-if="currentTime !== 0 && duration"
      class="video-progress-container"
      @click.stop="seek"
    >
      <div
        class="video-progress-bar"
        :style="`width: ${currentTime / duration * 100}%`"
      />
    </div>
    <v-chip
      v-if="workInProgress"
      color="rgba(0,0,0,0.5)"
      class="oblyk-video-work-in-progress"
      variant="flat"
      theme="dark"
    >
      {{ $t('components.video.workInProgress') }}
    </v-chip>
  </div>
</template>
<script>
import { mdiPlay, mdiArrowExpand, mdiReplay, mdiVolumeHigh, mdiVolumeOff } from '@mdi/js'
import AnimateOblykLogo from '~/components/layouts/AnimateOblykLogo'

export default {
  name: 'OblykVideo',
  components: { AnimateOblykLogo },
  props: {
    video: {
      type: Object,
      required: true
    },
    rounded: {
      type: Boolean,
      default: false
    }
  },

  setup () {
    return {
      mdiPlay,
      mdiArrowExpand,
      mdiReplay,
      mdiVolumeHigh,
      mdiVolumeOff
    }
  },

  data () {
    return {
      thumbnail: true,
      play: false,
      fullScreen: false,
      currentTime: 0,
      muted: true,
      ended: false,
      loading: false,
      thumbnailLoaded: !this.video.thumbnail_url,
      measuredAspectRatio: null,
      measuredDuration: null
    }
  },

  computed: {
    /* Calculés depuis la vidéo (et non en mounted) pour que le rendu serveur ait déjà les bonnes dimensions ; */
    /* sans dimensions ou durée dans les métadonnées, on prend celles mesurées dans le navigateur */
    workInProgress () {
      return [undefined, null].includes(this.video.video_metadata)
    },

    aspectRatio () {
      const metadata = this.video.video_metadata
      if (!metadata?.width || !metadata?.height) {
        return this.measuredAspectRatio || '4 / 3'
      }
      return `${metadata.width / metadata.height} / 1`
    },

    duration () {
      return this.video.video_metadata?.duration ?? this.measuredDuration
    }
  },

  mounted () {
    document.addEventListener('fullscreenchange', this.fullScreenChange)
  },

  beforeUnmount () {
    document.removeEventListener('fullscreenchange', this.fullScreenChange)
  },

  methods: {
    setMeasuredAspectRatio (width, height) {
      if (width > 0 && height > 0) {
        this.measuredAspectRatio = `${width} / ${height}`
      }
    },

    thumbnailLoad () {
      this.thumbnailLoaded = true
      const image = new Image()
      image.addEventListener('load', () => this.setMeasuredAspectRatio(image.naturalWidth, image.naturalHeight))
      image.src = this.video.thumbnail_url
    },

    videoMetadataLoaded () {
      const player = this.$refs.videoPlayer
      this.setMeasuredAspectRatio(player.videoWidth, player.videoHeight)
    },

    durationChange () {
      const videoDuration = this.$refs.videoPlayer.duration
      if (Number.isFinite(videoDuration) && videoDuration > 0) {
        this.measuredDuration = videoDuration
      }
    },

    playVideo () {
      this.thumbnail = false
      this.ended = false
      this.play = true
      this.$refs.videoPlayer.play()
        .catch(() => {
          /* Lecture refusée ou interrompue (fichier inaccessible, pause pendant le chargement…) */
          this.play = false
          this.loading = false
        })
    },

    pauseVideo () {
      this.$refs.videoPlayer.pause()
      this.play = false
    },

    endedVideo () {
      this.ended = true
    },

    replayVideo () {
      this.$refs.videoPlayer.currentTime = 0
      this.playVideo()
    },

    fullScreenVideo () {
      const player = this.$refs.videoPlayer
      if (player.requestFullscreen) {
        player.requestFullscreen()
          .then(() => { this.fullScreen = true })
          .catch(() => { this.fullScreen = false })
      } else if (player.webkitEnterFullscreen) {
        /* Safari sur iPhone : plein écran natif, la sortie est captée par webkitendfullscreen */
        player.webkitEnterFullscreen()
        this.fullScreen = true
      }
    },

    fullScreenChange () {
      this.fullScreen = document.fullscreenElement === this.$refs.videoPlayer
    },

    timeUpdate () {
      this.currentTime = this.$refs.videoPlayer.currentTime
      this.loading = false
      this.ended = false
    },

    seek (event) {
      const bar = event.currentTarget
      const ratio = event.offsetX / bar.offsetWidth
      this.$refs.videoPlayer.currentTime = ratio * this.duration
    }
  }
}
</script>

<style lang="scss">
.oblyk-video {
  position: relative;
  overflow: hidden;
  isolation: isolate;
  width: 100%;
  /* Vidéos verticales : hauteur limitée, le fond flouté remplit les côtés */
  max-height: min(70vh, 560px);
  /* Avant la miniature floutée : assombrit un peu le blanc (thème clair), éclaircit un peu le noir (thème sombre) */
  background-color: rgba(128, 128, 128, 0.2);
  color: white;
  .oblyk-video-backdrop {
    position: absolute;
    inset: 0;
    z-index: -1;
    background-position: center;
    background-size: cover;
    filter: blur(28px) brightness(0.55) saturate(1.3);
    transform: scale(1.3);
    opacity: 0;
    transition: opacity 0.3s ease;
    &.--loaded {
      opacity: 1;
    }
  }
  .oblyk-video-thumbnail,
  .oblyk-video-player {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
  }
  .oblyk-video-player {
    object-fit: contain;
  }
  .oblyk-video-middle-container {
    position: absolute;
    top: 50%;
    width: 100%;
    text-align: center;
    transform: translateY(-50%);
    .oblyk-video-play-btn,
    .oblyk-video-replay-btn {
      background-color: rgba(0, 0, 0, 0.4);
      backdrop-filter: blur(6px);
    }
  }
  .oblyk-video-work-in-progress {
    position: absolute;
    top: 5px;
    left: 5px;
  }
  .oblyk-video-controls {
    position: absolute;
    bottom: 0;
    width: 100%;
    padding: 24px 5px 5px;
    /* Garde les icônes blanches lisibles sur les images claires */
    background: linear-gradient(to top, rgba(0, 0, 0, 0.55), transparent);
    pointer-events: none;
    > * {
      pointer-events: auto;
    }
    /* Le logo a un margin-top de 5px (AnimateOblykLogo) qui le décale sous les icônes */
    .oblyk-svg-logo {
      margin-top: 0;
    }
  }
  .video-progress-container {
    position: absolute;
    bottom: 0;
    width: 100%;
    padding-top: 10px;
    .video-progress-bar {
      border-radius: 2px;
      height: 3px;
      background-color: rgb(255, 255, 255);
    }
  }
}
</style>
