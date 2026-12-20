import * as THREE from 'three'

export const ThreeJsMixin = {
  data () {
    return {
      TDArea: null,
      camera: null,
      scene: null,
      renderer: null,
      orbitControls: null,
      raycaster: null,
      pointer: null,
      stats: null,
      isDraggingScene: false,
      disableClick: false,
      animationId: null,
      TDAreaResizeObserver: null,
      edgeColor: this.$vuetify.theme.current.dark ? 'rgb(255, 255, 255)' : 'rgb(0, 0, 0)',
      labelPositionUpdatable: false,
      labelDisableEvent: false,
      labelDisableTimeout: null,
      objectsSceneSize: null,
      autoRotate: false
    }
  },

  beforeUnmount () {
    if (this.orbitControls) {
      this.orbitControls.removeEventListener('start', this.startDragging)
      this.orbitControls.removeEventListener('end', this.endDragging)
      this.orbitControls.removeEventListener('end', this.saveCameraPosition)
    }
    if (this.TDAreaResizeObserver && this.TDArea) {
      this.TDAreaResizeObserver.unobserve(this.TDArea)
      this.TDAreaResizeObserver = null
    }
    if (this.TDArea) {
      this.TDArea.removeEventListener('mousemove', this.highlightSpace)
      this.TDArea.removeEventListener('mousemove', this.disableClickOnDragging)
      this.TDArea.removeEventListener('mousedown', this.onMouseDown)
      this.cleanupThreeJS()
    }
    document.removeEventListener('scroll', this.addPointerInsensitiveClass)
    document.removeEventListener('wheel', this.addPointerInsensitiveClass)
    clearTimeout(this.labelDisableTimeout)
  },

  methods: {
    resizeThreeJsContainer () {
      const aspect = this.TDArea.offsetWidth / this.TDArea.offsetHeight
      if (this.camera.type === 'OrthographicCamera') {
        this.camera.left = -aspect * 5
        this.camera.right = aspect * 5
        this.camera.top = 5
        this.camera.bottom = -5
      } else {
        this.camera.aspect = aspect
      }
      this.camera.updateProjectionMatrix()

      this.renderer.setSize(this.TDArea.offsetWidth, this.TDArea.offsetHeight)
      this.renderScene()
    },

    initTDAResizer () {
      this.TDAreaResizeObserver = new ResizeObserver(this.resizeThreeJsContainer)
      this.TDAreaResizeObserver.observe(this.TDArea)
    },

    disableClickOnDragging () {
      this.disableClick = this.isDraggingScene
    },

    onMouseDown () {
      this.disableClick = false
    },

    startDragging () {
      this.isDraggingScene = true
      this.orbitControls.autoRotate = false
    },

    endDragging () {
      this.isDraggingScene = false
    },

    renderScene () {
      this.renderer.render(this.scene, this.camera)
      if (this.labelPositionUpdatable) {
        this.updateLabelsPosition()
      }
    },

    calculatePointerPosition (event) {
      if (!this.renderer) { return }

      // Convert mouse position to normalized device coordinates (-1 to +1)
      const canvasBounds = this.renderer.domElement.getBoundingClientRect()
      this.pointer.x = ((event.clientX - canvasBounds.left) / canvasBounds.width) * 2 - 1
      this.pointer.y = -((event.clientY - canvasBounds.top) / canvasBounds.height) * 2 + 1
      this.raycaster.setFromCamera(this.pointer, this.camera)
    },

    removeObject (object) {
      this.scene.remove(object)

      object.traverse((child) => {
        if (child.geometry) {
          child.geometry.dispose()
        }
        if (child.material) {
          if (child.material instanceof Array) {
            child.material.forEach(mat => mat.dispose())
          } else {
            child.material.dispose()
          }
        }
        if (child.userData.highlightMaterial) {
          child.userData.highlightMaterial.dispose()
        }
      })
    },

    cleanupThreeJS () {
      cancelAnimationFrame(this.animationId)

      if (this.orbitControls !== null) {
        this.orbitControls.dispose()
        this.orbitControls = null
      }

      if (this.scene !== null) {
        this.scene.traverse((object) => {
          if (object.geometry) {
            object.geometry.dispose()
          }
          if (object.material) {
            if (Array.isArray(object.material)) {
              for (const material of object.material) {
                this.cleanMaterial(material)
              }
            } else {
              this.cleanMaterial(object.material)
            }
          }
        })
      }

      if (this.renderer !== null) {
        this.renderer.dispose()
        this.renderer.domElement = null
      }

      this.scene = null
      this.camera = null
      this.orbitControls = null
      this.renderer = null
      this.raycaster = null
      this.pointer = null
      this.disableClick = false
      this.isDraggingScene = false
      this.labelPositionUpdatable = false
      this.labelDisableEvent = false
      this.objectsSceneSize = null
      if (this.labelDisableTimeout) {
        clearTimeout(this.labelDisableTimeout)
      }
    },

    cleanMaterial (material) {
      material.dispose()
      for (const key of Object.keys(material)) {
        const value = material[key]
        if (value && typeof value === 'object' && 'minFilter' in value) {
          value.dispose()
        }
      }
    },

    canvasToPng (fileName) {
      this.renderScene()
      const a = document.createElement('a')
      document.body.appendChild(a)
      a.style.display = 'none'
      this.TDArea.querySelector('canvas').toBlob((blob) => {
        a.href = window.URL.createObjectURL(blob)
        a.download = `${fileName}.png`
        a.click()
      })
    },

    canvasToFile (fileName) {
      this.renderScene()
      return new Promise((resolve, reject) => {
        this.TDArea.querySelector('canvas').toBlob((blob) => {
          const file = new File([blob], `${fileName}.png`, { type: 'image/png' })
          resolve(file)
        }, 'image/png', 1)
      })
    },

    autoRotateScene (autoRotateSpeed = -1) {
      if (!this.autoRotate) {
        this.orbitControls.autoRotate = true
        this.orbitControls.autoRotateSpeed = autoRotateSpeed
        this.orbitControls.removeEventListener('change', this.renderScene)
        this.animate()
      } else if (this.animationId !== null) {
        this.orbitControls.addEventListener('change', this.renderScene)
        cancelAnimationFrame(this.animationId)
      }
      this.autoRotate = !this.autoRotate
    },

    animate () {
      this.animationId = requestAnimationFrame(this.animate)

      // Update controls
      if (this.orbitControls) {
        this.orbitControls.update()
      }

      // Render the scene
      this.renderScene()
    },

    saveCameraPosition () {
      const cameraParams = {
        position: this.camera.position.clone(),
        target: this.orbitControls.target.clone(),
        zoom: this.camera.zoom
      }
      localStorage.setItem(`cameraPosition-${this.threeDEnvironment}`, JSON.stringify(cameraParams))
    },

    fitCameraToObjects (objects, offset = 1.2) {
      // The 3D area is hidden while loading (0 x 0, so a NaN aspect) and the ResizeObserver may not have fired yet:
      // a NaN aspect would make the camera position NaN for good, leaving the scene empty.
      this.resizeThreeJsContainer()

      const size = new THREE.Vector3()
      const center = new THREE.Vector3()
      const box = new THREE.Box3()
      for (const object of objects) {
        box.expandByObject(object)
      }

      box.getSize(size)
      box.getCenter(center)

      const maxSize = Math.max(size.x, size.y, size.z)
      const fitHeightDistance = maxSize / (2 * Math.atan(Math.PI * this.camera.fov / 360))
      const fitWidthDistance = fitHeightDistance / this.camera.aspect
      const distance = offset * Math.max(fitHeightDistance, fitWidthDistance)

      const direction = this.orbitControls.target.clone()
        .sub(this.camera.position)
        .normalize()
        .multiplyScalar(distance)

      this.orbitControls.maxDistance = distance * offset * 1.5
      this.orbitControls.target.copy(center)

      this.camera.near = distance / 100
      this.camera.far = distance * 100
      this.camera.updateProjectionMatrix()

      this.camera.position.copy(this.orbitControls.target).sub(direction)
      this.orbitControls.update()
      this.renderScene()
    },

    setView (view) {
      const target = this.orbitControls.target.clone()
      if (view === 'top') {
        const max = Math.max(this.objectsSceneSize.x, this.objectsSceneSize.y, this.objectsSceneSize.z)
        this.orbitControls.target.y = 0

        this.camera.position.set(target.x, target.y + max, target.z)
      }
      if (view === 'bottom') {
        const max = Math.max(this.objectsSceneSize.x, this.objectsSceneSize.y, this.objectsSceneSize.z)
        this.orbitControls.target.y = 0

        this.camera.position.set(target.x, (target.y + max) * -1, target.z)
      }
      this.orbitControls.update()
      this.renderScene()
    },

    initLabelInsensitiveEvent () {
      document.addEventListener('scroll', this.addPointerInsensitiveClass)
      document.addEventListener('wheel', this.addPointerInsensitiveClass)
    },

    addPointerInsensitiveClass () {
      if (this.labelDisableTimeout) {
        clearTimeout(this.labelDisableTimeout)
      }
      this.labelDisableEvent = true
      this.labelDisableTimeout = setTimeout(() => {
        this.labelDisableEvent = false
        this.labelDisableTimeout = null
      }, 300)
    },

    addShadowLight (objects) {
      const size = new THREE.Vector3()
      const center = new THREE.Vector3()
      const box = new THREE.Box3()
      for (const object of objects) {
        box.expandByObject(object)
      }

      box.getSize(size)
      box.getCenter(center)

      const dirLight = new THREE.DirectionalLight('rgb(255, 255, 255)', 0.8)
      dirLight.position.set(0, size.z + 2, 0)
      dirLight.castShadow = true
      dirLight.shadow.mapSize.width = 100
      dirLight.shadow.mapSize.height = 100
      dirLight.shadow.bias = -0.0005
      dirLight.shadow.camera.left = -size.x / 2 + center.x - 0.5
      dirLight.shadow.camera.right = size.x / 2 + center.x + 0.5
      dirLight.shadow.camera.top = size.z / 2 - center.z + 0.5
      dirLight.shadow.camera.bottom = -size.z / 2 - center.z - 0.5
      dirLight.shadow.camera.near = 1
      dirLight.shadow.camera.far = 100
      this.scene.add(dirLight)
    },

    buildGroundPlan (objects) {
      const size = new THREE.Vector3()
      const center = new THREE.Vector3()
      const box = new THREE.Box3()
      for (const object of objects) {
        box.expandByObject(object)
      }

      box.getSize(size)
      box.getCenter(center)

      const planeGeometry = new THREE.PlaneGeometry(size.x + 5, size.z + 5)
      const planeMaterial = new THREE.ShadowMaterial({ color: 'rgb(0, 0, 0)', opacity: 0.07 })
      const plane = new THREE.Mesh(planeGeometry, planeMaterial)

      plane.rotation.x = -Math.PI / 2
      plane.position.set(center.x, box.min.y, center.z)
      plane.receiveShadow = true

      this.scene.add(plane)
    }
  }
}
