<template>
  <v-dialog
    v-model="helpDialog"
    max-width="500"
  >
    <v-card>
      <v-card-title class="d-flex align-center">
        <v-icon color="primary" start>
          {{ oblykSprayWall }}
        </v-icon>
        Spray Wall Studio
        <v-btn class="ml-auto" icon variant="text" @click="helpDialog = false">
          <v-icon color="primary">
            {{ mdiClose }}
          </v-icon>
        </v-btn>
      </v-card-title>
      <div class="px-6">
        <p class="mb-4">
          Le <strong>Spray Wall Studio</strong> vous permet de détourer les prises de votre mur pour que vos grimpeurs et grimpeuses n'aient pas à le faire !
        </p>
        <p class="font-weight-medium mb-1 border-bottom">
          <v-icon color="primary" start>
            {{ mdiKeyboardVariant }}
          </v-icon>
          Raccourcis clavier
        </p>
        <v-table density="compact" class="mb-6">
          <tbody>
            <tr>
              <td class="smallest-table-column px-0">
                <v-chip size="small" class="rounded-sm">
                  p
                </v-chip>
              </td>
              <td class="pl-2">
                Ajouter une prise
                <cite>(rappuyer sur "p" pour enregistrer et commencer une nouvelle prise)</cite>
              </td>
            </tr>
            <tr>
              <td class="smallest-table-column px-0">
                <v-chip size="small" class="rounded-sm">
                  e
                </v-chip>
              </td>
              <td class="pl-2">
                Éditer la prise sélectionnée
              </td>
            </tr>
            <tr>
              <td class="smallest-table-column px-0">
                <v-chip size="small" class="rounded-sm">
                  supr
                </v-chip>
              </td>
              <td class="pl-2">
                Supprimer la prise sélectionnée
              </td>
            </tr>
            <tr>
              <td class="smallest-table-column px-0">
                <v-chip size="small" class="rounded-sm">
                  esc
                </v-chip>
              </td>
              <td class="pl-2">
                Annuler l'ajout ou l'édition
              </td>
            </tr>
            <tr>
              <td class="smallest-table-column px-0">
                <v-chip size="small" class="rounded-sm">
                  Entrer
                </v-chip>
              </td>
              <td class="pl-2">
                Enregister la nouvelle prise, ou sauvegarder la prise en cours d'édition
              </td>
            </tr>
          </tbody>
        </v-table>

        <div class="mb-6">
          <p class="font-weight-medium mb-1 border-bottom">
            <v-icon size="20" start color="primary">
              {{ mdiOrderNumericAscending }}
            </v-icon>
            Dans quel ordre procéder ?
          </p>
          <ol class="mb-3 pl-6">
            <li>Lancez la détéction des prises <v-icon>{{ mdiCreation }}</v-icon></li>
            <li>Corrigez ou supprimez les prises mal détectées</li>
            <li>Ajoutez les prises vissées sur le mur et les volumes (ou vissées sur d'autres prises)</li>
            <li>Vérifiez que vous n'en avait pas oublié avec le bouton <v-icon>{{ mdiCircleOpacity }}</v-icon></li>
            <li>Finissez pas les volumes</li>
          </ol>
        </div>

        <div class="mb-6">
          <p class="font-weight-medium mb-1 border-bottom">
            <v-icon size="20" start color="primary">
              {{ mdiVectorSquare }}
            </v-icon>
            Combien de point pour une prise ?
          </p>
          <p class="mb-4">
            Restez simple ! Quelques points autour d'une prise suffisent.
          </p>
          <v-row>
            <v-col cols="6" class="text-center">
              <v-img
                src="/images/spray_wall_too_many_points.png"
                class="rounded-sm"
              />
              <p class="text-red font-weight-medium mt-2">
                <v-icon size="20" color="red" start>
                  {{ mdiThumbDown }}
                </v-icon>
                Trop points
              </p>
            </v-col>
            <v-col cols="6" class="text-center">
              <v-img
                src="/images/spray_wall_enough_points.png"
                class="rounded-sm"
              />
              <p class="text-green font-weight-medium mt-2">
                <v-icon size="20" color="green" start>
                  {{ mdiThumbUp }}
                </v-icon>
                Suffisamment de points
              </p>
            </v-col>
          </v-row>
        </div>

        <div class="mb-6">
          <p class="font-weight-medium mb-1 border-bottom">
            <v-icon size="20" start color="primary">
              {{ mdiAccountGroup }}
            </v-icon>
            Détourer votre mur à plusieurs
          </p>
          <p class="mb-4">
            Sur le <strong>Spray Wall Studio</strong> : les ajouts, suppressions et éditions sont synchronisées en temps réel !
          </p>
        </div>
      </div>
      <v-card-actions class="justify-center">
        <v-btn
          variant="outlined"
          color="deep-purple-accent-4"
          @click="helpDialog = false"
        >
          OK
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script>
import {
  mdiClose,
  mdiKeyboardVariant,
  mdiThumbUp,
  mdiThumbDown,
  mdiAccountGroup,
  mdiCircleOpacity,
  mdiVectorSquare,
  mdiOrderNumericAscending,
  mdiCreation
} from '@mdi/js'
import { oblykSprayWall } from '~/assets/oblyk-icons'

export default {
  name: 'SprayWallEditorHelpDialog',
  props: {
    sprayWall: {
      type: Object,
      required: true
    }
  },

  setup () {
    return {
      mdiClose,
      oblykSprayWall,
      mdiKeyboardVariant,
      mdiThumbUp,
      mdiAccountGroup,
      mdiThumbDown,
      mdiCircleOpacity,
      mdiVectorSquare,
      mdiOrderNumericAscending,
      mdiCreation
    }
  },

  data () {
    return {
      helpDialog: false
    }
  },

  methods: {
    toggleHelpDialog (force = null) {
      this.helpDialog = force || !this.helpDialog
    }
  }
}
</script>
