<template>
  <div style="position: relative; height: 100%; width: 100%;">
    <v-btn
      style="position: absolute; right: 0; bottom: 0;"
      icon
      variant="text"
      size="x-large"
      :loading="loadingCapture"
      @click="takeCapture"
    >
      <v-icon>
        {{ mdiCamera }}
      </v-icon>
    </v-btn>
    <div
      id="three-d-area"
      style="height: 100%; width: 100%;"
    >
      <p class="text-center mt-10 mb-4">
        {{ $t('common.loading') }}
      </p>
    </div>
  </div>
</template>

<script>
import { mdiCamera } from '@mdi/js'
import * as THREE from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { ThreeJsMixin } from '~/mixins/ThreeJsMixin'
import OblykApi from '~/services/oblyk-api/OblykApi'

export default {
  name: 'GymSpaceThreeDPicture',
  mixins: [ThreeJsMixin],
  props: {
    gymSpace: {
      type: Object,
      required: true
    },
    captureCallback: {
      type: Function,
      default: null
    }
  },

  setup () {
    return {
      mdiCamera
    }
  },

  data () {
    return {
      loadingCapture: false
    }
  },

  mounted () {
    this.TDArea = document.getElementById('three-d-area')
    this.initThreeJs()
  },

  methods: {
    initThreeJs () {
      if (this.gymSpace.three_d_mtl_url === null) {
        return
      }

      // Camera
      this.camera = markRaw(new THREE.PerspectiveCamera(45, this.TDArea.offsetWidth / this.TDArea.offsetHeight, 1, 200))
      this.camera.position.z = 25
      this.camera.position.y = 25
      this.camera.position.x = 25

      // Scene
      this.scene = markRaw(new THREE.Scene())
      this.scene.background = null

      // Ambient Light
      const ambientLight = new THREE.AmbientLight('rgb(255,255,255)', 0.7)
      this.scene.add(ambientLight)

      // Hemisphere Light
      const light = new THREE.HemisphereLight('rgb(255,255,255)', 'rgb(0,0,0)', 3)
      this.scene.add(light)

      // Renderer
      this.renderer = markRaw(new THREE.WebGLRenderer({ antialias: true, alpha: true }))
      this.renderer.shadowMap.enabled = true
      this.renderer.shadowMap.type = THREE.PCFShadowMap
      this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
      this.renderer.setSize(this.TDArea.offsetWidth, this.TDArea.offsetHeight)

      // Load files
      const loader = new GLTFLoader()
      const edgeLine = new THREE.LineBasicMaterial({ color: this.edgeColor, opacity: 0.3, transparent: true })
      loader.load(this.gymSpace.three_d_gltf_url, (gltf) => {
        const object = gltf.scene
        this.spaceObject = markRaw(object)

        const treatedColors = []
        object.traverse((child) => {
          if (child.isMesh) {
            child.castShadow = true
            child.receiveShadow = true

            if (this.gymSpace.three_d_parameters?.highlight_edges) {
              const edges = new THREE.EdgesGeometry(child.geometry)
              const line = new THREE.LineSegments(edges, edgeLine)
              child.add(line)
            }

            // color correction
            if (!treatedColors.includes(child.material.uuid)) {
              const color = child.material.color
              const rgbColor = `rgb(${Math.round(255 * color.r)}, ${Math.round(255 * color.g)}, ${Math.round(255 * color.b)})`
              child.material.color = new THREE.Color(rgbColor)
              treatedColors.push(child.material.uuid)
            }
          }
        })

        this.scene.add(object)

        // Update line Segments color
        object.children.forEach((child) => { if (child.isLineSegments) { child.material = edgeLine } })

        // Center space on center of scene
        const box = new THREE.Box3().setFromObject(object)
        const center = new THREE.Vector3()
        box.getCenter(center)
        this.orbitControls.target.copy(center)
        this.orbitControls.update()
        this.buildGroundPlan([object])
        this.addShadowLight([object])

        this.renderScene()
      })

      this.TDArea.innerHTML = null
      this.TDArea.appendChild(this.renderer.domElement)

      // Orbit controller
      this.orbitControls = markRaw(new OrbitControls(this.camera, this.renderer.domElement))
      this.orbitControls.minDistance = 1
      this.orbitControls.maxDistance = 100
      this.orbitControls.maxPolarAngle = Math.PI / 2
      this.orbitControls.addEventListener('change', this.renderScene)

      // Raycaster and mouse setup
      this.raycaster = markRaw(new THREE.Raycaster())
      this.pointer = markRaw(new THREE.Vector2())

      this.TDArea.addEventListener('mousemove', this.disableClickOnDragging, false)
      this.TDArea.addEventListener('mousedown', this.onMouseDown)
      this.orbitControls.addEventListener('start', this.startDragging)
      this.orbitControls.addEventListener('end', this.endDragging)

      this.TDArea.addEventListener('mousemove', this.pointerMouveEvent, false)
      this.TDArea.addEventListener('mouseup', this.pointerUpEvent, false)

      this.initTDAResizer()
      this.renderScene()
    },

    async takeCapture () {
      this.loadingCapture = true
      const file = await this.canvasToFile(this.gymSpace.name)

      new OblykApi(this.$axios, this.$auth)
        .post(
          `/gyms/${this.$route.params.gymId}/gym_spaces/${this.gymSpace.id}/add_three_d_capture`,
          {
            gym_space: {
              three_d_picture: file,
              three_d_camera_position: {
                x: this.camera.position.x,
                y: this.camera.position.y,
                z: this.camera.position.z
              }
            }
          },
          { multipart: true }
        )
        .then((resp) => {
          this.captureCallback(resp.data)
        })
        .catch((err) => {
          this.$bus.emit('alertFromApiError', err, 'gymRoute')
        })
        .then(() => {
          this.loadingCapture = false
        })
    }
  }
}
</script>
