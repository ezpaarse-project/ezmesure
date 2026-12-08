<template>
  <div>
    <SkeletonPageLoader
      v-if="error"
      :error="error"
      show
      show-refresh
      @click:refresh="refresh()"
    />

    <div v-else>
      <ezr-task-preset-table
        v-model:items-per-page="itemsPerPage"
        :title-prefix="`${$t('menu.admin.report.title')} / `"
        :items-per-page-options="itemsPerPageOptions"
      >
        <template #prepend>
          <v-btn
            icon="$mdi-menu"
            @click="toggle()"
          />
        </template>
      </ezr-task-preset-table>
    </div>
  </div>
</template>

<script setup>
const { toggle } = useDrawerStore();

const {
  error,
  itemsPerPage,
  itemsPerPageOptions,
  refresh,
} = await useEzr();
</script>
