<template>
  <v-list-item>
    <div style="max-width: 60px">
      <v-list-item-title>
        <v-chip>
          L.{{ index + 1 }}
        </v-chip>
      </v-list-item-title>
    </div>
      <v-list-item-title>
        <!-- No grade when they are protected -->
        <template v-if="section.grade">
          <strong>
            {{ section.grade }}
          </strong> |
        </template>
        <span class="span-comma">
          <span v-if="section.height">
            {{ section.height }} {{ $t('common.meters') }}
          </span>
          <span v-if="section.bolt_type">
            {{ $t(`models.boltType.${section.bolt_type}`) }}
          </span>
          <span v-if="section.bolt_count">
            {{ $t('components.cragRoute.pointCount', { count: section.bolt_count }, section.bolt_count) }}
          </span>
          <span v-if="section.anchor_type">
            <strong>{{ $t('models.cragRoute.anchor') }} :</strong>
            {{ $t(`models.anchorType.${section.anchor_type}`) }}
          </span>
        </span>
      </v-list-item-title>
      <v-list-item-subtitle class="text-wrap">
        {{ section.description }}
      </v-list-item-subtitle>
      <v-list-item-subtitle>
        <small
          v-for="(tag, tagIndex) in section.tags"
          :key="`route-section-tag-${tagIndex}`"
        >
          #{{ $t(`models.tags.${tag}`) }}
        </small>
      </v-list-item-subtitle>
  </v-list-item>
</template>

<script>
export default {
  name: 'CragRouteSectionItemList',
  props: {
    cragRoute: {
      type: Object,
      required: true
    },
    section: {
      type: Object,
      required: true
    },
    index: {
      type: Number,
      required: true
    }
  }
}
</script>
