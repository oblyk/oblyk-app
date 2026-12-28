<template>
  <div>
    <p class="mb-4">
      Suivant le type de fichier 3D que vous voulez importer, choisissez l'une des options ci-dessous :
    </p>
    <v-expansion-panels>
      <v-expansion-panel>
        <v-expansion-panel-title>
          <p>
            Je souhaite importer un fichier <code class="font-weight-bold">.obj.zip</code>
          </p>
        </v-expansion-panel-title>
        <v-expansion-panel-text>
          <p class="mb-4">Exemple : Lors de l'export en OBJ sur la version web de SketchUp, un fichier .obj.zip est à télécharger</p>
          <v-form
            enctype="multipart/form-data"
            @submit.prevent="submit('obj_zip')"
          >
            <v-file-input
              v-model="file"
              variant="outlined"
              accept="application/zip,*"
              truncate-length="30"
              placeholder="Fichier .obj.zip"
            />
            <submit-form
              :overlay="submitOverlay"
              :progressable="true"
              :progress-value="uploadPercentage"
              :go-back-btn="false"
            />
          </v-form>
        </v-expansion-panel-text>
      </v-expansion-panel>

      <v-expansion-panel>
        <v-expansion-panel-title>
          <p>
            Je souhaite importer deux fichiers, un <code class="font-weight-bold">.obj</code> et un <code class="font-weight-bold">.mtl</code>
          </p>
        </v-expansion-panel-title>
        <v-expansion-panel-text>
          <p class="mb-4">
            Exemple : Lors de l'export en OBJ sur SketchUp Desktop, deux fichiers sont produits, un .obj et un .mtl.<br>
            Les deux doivent être fournis.
          </p>
          <v-form
            enctype="multipart/form-data"
            @submit.prevent="submit('obj_mtl')"
          >
            <v-file-input
              v-model="fileObj"
              variant="outlined"
              accept=".obj,*"
              truncate-length="30"
              placeholder="Fichier .obj"
            />
            <v-file-input
              v-model="fileMtl"
              variant="outlined"
              accept=".mtl,*"
              truncate-length="30"
              placeholder="Fichier .mtl"
            />
            <submit-form
              :overlay="submitOverlay"
              :progressable="true"
              :progress-value="uploadPercentage"
              :go-back-btn="false"
            />
          </v-form>
        </v-expansion-panel-text>
      </v-expansion-panel>

      <v-expansion-panel>
        <v-expansion-panel-title>
          <p>
            Je souhaite importer un fichier <code class="font-weight-bold">.gltf</code>
          </p>
        </v-expansion-panel-title>
        <v-expansion-panel-text>
          <p class="mb-4">
            D'autres logiciels comme Blender, Revit ou FreeCad, peuvent exporter leur modèle 3D au format .gltf
          </p>
          <v-form
            enctype="multipart/form-data"
            @submit.prevent="submit('gltf')"
          >
            <v-file-input
              v-model="file"
              variant="outlined"
              accept=".gltf,*"
              truncate-length="30"
              placeholder="Fichier .gltf"
            />
            <submit-form
              :overlay="submitOverlay"
              :progressable="true"
              :progress-value="uploadPercentage"
              :go-back-btn="false"
            />
          </v-form>
        </v-expansion-panel-text>
      </v-expansion-panel>
    </v-expansion-panels>
  </div>
</template>

<script>
import { mdiMenuDown, mdiMenuRight } from '@mdi/js'
import { FormHelpers } from '@/mixins/FormHelpers'
import SubmitForm from '@/components/forms/SubmitForm'
import OblykApi from '~/services/oblyk-api/OblykApi'

export default {
  name: 'GymSpaceThreeDPlanForm',
  components: { SubmitForm },
  mixins: [FormHelpers],
  props: {
    gymSpace: {
      type: Object,
      default: null
    }
  },

  setup () {
    return {
      mdiMenuDown,
      mdiMenuRight
    }
  },

  data () {
    return {
      file: null,
      fileObj: null,
      fileMtl: null,
      redirectTo: null,
      uploadPercentage: 0
    }
  },

  mounted () {
    const urlParams = new URLSearchParams(window.location.search)
    this.redirectTo = urlParams.get('redirect_to')
  },

  methods: {
    submit (fileType) {
      this.submitOverlay = true
      const gymSpace = { import_type: fileType }
      if (this.file && (fileType === 'obj_zip' || fileType === 'gltf')) {
        gymSpace.three_d_file = this.file
      }
      if (this.fileObj && this.fileMtl && fileType === 'obj_mtl') {
        gymSpace.three_d_file_obj = this.fileObj
        gymSpace.three_d_file_mtl = this.fileMtl
      }

      new OblykApi(this.$axios, this.$auth)
        .post(
          `/gyms/${this.gymSpace.gym.id}/gym_spaces/${this.gymSpace.id}/add_three_d_file`,
          { gym_space: gymSpace },
          {
            multipart: true,
            onUploadProgress: (progressEvent) => {
              this.uploadPercentage = parseInt(Math.round((progressEvent.loaded / progressEvent.total) * 100))
            }
          }
        )
        .then(() => {
          if (this.redirectTo) {
            this.$backStack.leaveForm(this.redirectTo)
          } else {
            this.$backStack.leaveForm(`${this.gymSpace.gym.admin_app_path}/spaces/${this.gymSpace.id}/edit-three-d`)
          }
        })
        .catch((err) => {
          this.$bus.emit('alertFromApiError', err, 'gymSpace')
        }).then(() => {
          this.submitOverlay = false
        })
    }
  }
}
</script>
