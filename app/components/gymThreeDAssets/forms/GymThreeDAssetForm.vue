<template>
  <v-form
    enctype="multipart/form-data"
    @submit.prevent="submit()"
  >
    <v-text-field
      v-model="data.name"
      variant="outlined"
      label="Nom de la décoration"
    />
    <v-textarea
      v-model="data.description"
      variant="outlined"
      label="Description"
    />

    <p class="mb-4">
      Suivant le type de fichier 3D que vous voulez importer, choisissez l'une des options ci-dessous :
    </p>
    <v-expansion-panels
      v-model="importTypeIndex"
      flat
      gap="4"
      class="mb-6"
    >
      <v-expansion-panel>
        <v-expansion-panel-title>
          <p>
            Je souhaite importer un fichier <code class="font-weight-bold">.obj.zip</code>
          </p>
        </v-expansion-panel-title>
        <v-expansion-panel-text>
          <p class="mb-4">Exemple : Lors de l'export en OBJ sur la version web de SketchUp, un fichier .obj.zip est à télécharger</p>
          <v-file-input
            v-model="data.objZipFile"
            variant="outlined"
            truncate-length="30"
            placeholder="Fichier .obj.zip"
          />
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
          <v-file-input
            v-model="data.objFile"
            variant="outlined"
            accept=".obj,*"
            truncate-length="30"
            placeholder="Fichier .obj"
          />
          <v-file-input
            v-model="data.mtlFile"
            variant="outlined"
            accept=".mtl,*"
            truncate-length="30"
            placeholder="Fichier .mtl"
          />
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
          <v-file-input
            v-model="data.gltfFile"
            variant="outlined"
            accept=".gltf,*"
            truncate-length="30"
            placeholder="Fichier .gltf"
          />
        </v-expansion-panel-text>
      </v-expansion-panel>
    </v-expansion-panels>

    <div
      v-if="submitMethode === 'put'"
      class="mb-6 mt-5"
    >
      <p>
        <span @click="advancedOptions = !advancedOptions">
          <v-icon start>
            {{ advancedOptions ? mdiMenuDown : mdiMenuRight }}
          </v-icon>
          {{ $t('common.advancedOptions') }}
        </span>
      </p>
      <div
        v-if="advancedOptions"
      >
        <v-checkbox
          v-model="data.three_d_parameters.color_correction_sketchup_exports"
          label="Corriger les couleurs des exports Sketchup"
          hide-details
        />
        <v-checkbox
          v-model="data.three_d_parameters.highlight_edges"
          label="Marquer les arrêtes pour améliorer la lisibilité des structures"
        />
      </div>
    </div>

    <submit-form
      :go-back-btn="false"
      :overlay="submitOverlay"
      :progressable="true"
      :progress-value="uploadPercentage"
      submit-btn-dark
    >
      <v-btn
        v-if="gymThreeDAsset !== null"
        variant="outlined"
        class="mr-1"
        :loading="loadingDelete"
        color="red"
        @click="deleteAsset()"
      >
        <v-icon start>
          {{ mdiTrashCan }}
        </v-icon>
        {{ $t('actions.delete') }}
      </v-btn>
    </submit-form>
  </v-form>
</template>

<script>
import { mdiMenuRight, mdiMenuDown, mdiTrashCan } from '@mdi/js'
import { FormHelpers } from '@/mixins/FormHelpers'
import SubmitForm from '@/components/forms/SubmitForm'
import OblykApi from '~/services/oblyk-api/OblykApi'

export default {
  name: 'GymThreeDAssetForm',
  components: { SubmitForm },
  mixins: [FormHelpers],
  props: {
    gym: {
      type: Object,
      required: true
    },
    gymThreeDAsset: {
      type: Object,
      default: null
    }
  },

  setup () {
    return {
      mdiTrashCan,
      mdiMenuRight,
      mdiMenuDown
    }
  },

  data () {
    return {
      data: {
        name: this.gymThreeDAsset?.name,
        description: this.gymThreeDAsset?.description,
        objZipFile: null,
        objFile: null,
        mtlFile: null,
        gltfFile: null,
        three_d_parameters: {
          color_correction_sketchup_exports: this.gymThreeDAsset?.three_d_parameters?.color_correction_sketchup_exports,
          highlight_edges: this.gymThreeDAsset?.three_d_parameters?.highlight_edges
        }
      },
      importTypeIndex: null,
      loadingDelete: false,
      redirectTo: null,
      uploadPercentage: 0,
      advancedOptions: false,
      importTypes: ['obj_zip', 'obj_mtl', 'gltf']
    }
  },

  mounted () {
    const urlParams = new URLSearchParams(window.location.search)
    this.redirectTo = urlParams.get('redirect_to')
  },

  methods: {
    submit () {
      this.submitOverlay = true
      const gymThreeDAsset = {
        name: this.data.name,
        description: this.data.description || '',
        three_d_parameters: {
          color_correction_sketchup_exports: this.data.three_d_parameters.color_correction_sketchup_exports,
          highlight_edges: this.data.three_d_parameters.highlight_edges
        }
      }
      if (this.importTypeIndex !== null) {
        const importType = this.importTypes[this.importTypeIndex]
        gymThreeDAsset.import_type = importType
        if (importType === 'obj_zip') {
          gymThreeDAsset.three_d_file = this.data.objZipFile
        } else if (importType === 'gltf') {
          gymThreeDAsset.three_d_file = this.data.gltfFile
        } else if (importType === 'obj_mtl') {
          gymThreeDAsset.three_d_file_obj = this.data.objFile
          gymThreeDAsset.three_d_file_mtl = this.data.mtlFile
        }
      }

      const api = new OblykApi(this.$axios, this.$auth)
      const data = { gym_three_d_asset: gymThreeDAsset }
      const options = {
        multipart: true,
        onUploadProgress: (progressEvent) => {
          this.uploadPercentage = parseInt(Math.round((progressEvent.loaded / progressEvent.total) * 100))
        }
      }
      const request = this.submitMethode === 'post'
        ? api.post(`/gyms/${this.gym.id}/gym_three_d_assets`, data, options)
        : api.put(`/gyms/${this.gym.id}/gym_three_d_assets/${this.gymThreeDAsset.id}`, data, options)

      request
        .then((resp) => {
          if (this.redirectTo) {
            this.$backStack.leaveForm(this.redirectTo)
          } else if (this.submitMethode === 'post') {
            this.$backStack.leaveForm(`${this.gym.app_paths.admin}/three-d-assets/${resp.data.id}/edit`)
          } else {
            location.reload()
          }
        })
        .catch((err) => {
          this.$bus.emit('alertFromApiError', err, 'gymSpace')
        }).then(() => {
          this.submitOverlay = false
        })
    },

    deleteAsset () {
      if (confirm('Êtes-vous sûr de vouloir supprimer cette décoration ?')) {
        this.loadingDelete = true
        new OblykApi(this.$axios, this.$auth)
          .delete(`/gyms/${this.gym.id}/gym_three_d_assets/${this.gymThreeDAsset.id}`)
          .then(() => {
            if (this.redirectTo) {
              this.$backStack.leaveForm(this.redirectTo)
            } else {
              this.$backStack.leaveForm(`${this.gym.app_paths.admin}/spaces/edit-three-d`)
            }
          })
          .finally(() => {
            this.loadingDelete = false
          })
      }
    }
  }
}
</script>
