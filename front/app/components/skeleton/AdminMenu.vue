<template>
  <v-navigation-drawer v-model="isOpen" color="grey-lighten-3" width="300">
    <v-list density="compact" class="text-grey-darken-3 pa-0">
      <v-list-item
        :title="$t('menu.admin.institutions.title')"
        to="/admin/institutions"
        prepend-icon="$mdi-domain"
      />

      <v-list-item
        :title="$t('menu.admin.users.title')"
        to="/admin/users"
        prepend-icon="$mdi-account-multiple"
      />

      <v-list-group value="harvests">
        <template #activator="{ props }">
          <v-list-item
            :title="$t('menu.admin.harvest.title')"
            prepend-icon="$mdi-tractor"
            v-bind="props"
          />
        </template>

        <v-list-item
          :title="$t('menu.admin.harvest.items.endpoints.title')"
          to="/admin/endpoints"
          prepend-icon="$mdi-api"
        />

        <v-list-item
          :title="$t('menu.admin.harvest.items.institutions.title')"
          to="/admin/harvests/institutions"
          prepend-icon="$mdi-domain"
          exact
        />

        <v-list-item
          :title="$t('menu.admin.harvest.items.sessions.title')"
          to="/admin/harvests"
          prepend-icon="$mdi-file-tree"
          exact
        />

        <v-list-item
          :title="$t('menu.admin.harvest.items.alerts.title')"
          to="/admin/harvests/alerts"
          prepend-icon="$mdi-bell-outline"
        />
      </v-list-group>

      <v-list-group value="dashboards">
        <template #activator="{ props }">
          <v-list-item
            :title="$t('menu.admin.dashboards.title')"
            prepend-icon="$mdi-monitor-dashboard"
            v-bind="props"
          />
        </template>

        <v-list-item
          :title="$t('menu.admin.dashboards.items.spaces.title')"
          to="/admin/spaces"
          prepend-icon="$mdi-tab"
        />

        <v-list-item
          :title="$t('menu.admin.dashboards.items.templates.title')"
          to="/admin/dashboards"
          prepend-icon="$mdi-view-dashboard"
          exact
        />

        <v-list-item
          :title="$t('menu.admin.dashboards.items.collections.title')"
          to="/admin/dashboard-collections"
          prepend-icon="$mdi-folder-table"
          exact
        />
      </v-list-group>

      <v-list-group value="ezREEPORT">
        <template #activator="{ props }">
          <v-list-item
            :title="$t('menu.admin.report.title')"
            prepend-icon="$mdi-file-chart-outline"
            v-bind="props"
          />
        </template>

        <v-list-item
          :title="$t('menu.admin.report.items.template.title')"
          to="/admin/report/templates"
          prepend-icon="$mdi-view-grid"
        />

        <v-list-item
          :title="$t('menu.admin.report.items.preset.title')"
          to="/admin/report/presets"
          prepend-icon="$mdi-file"
        />

        <v-list-item
          :title="$t('menu.admin.report.items.task.title')"
          to="/admin/report/tasks"
          prepend-icon="$mdi-email"
        />

        <v-list-item
          :title="$t('menu.admin.report.items.admin.title')"
          to="/admin/report"
          prepend-icon="$mdi-tools"
        />

        <v-list-item
          :title="$t('menu.admin.report.items.activity.title')"
          to="/admin/report/activity"
          prepend-icon="$mdi-history"
        />
      </v-list-group>

      <v-list-group value="data">
        <template #activator="{ props }">
          <v-list-item
            :title="$t('menu.admin.data.title')"
            prepend-icon="$mdi-database"
            v-bind="props"
          />
        </template>

        <v-list-item
          :title="$t('menu.admin.data.items.repositories.title')"
          to="/admin/repositories"
          prepend-icon="$mdi-database"
        />

        <v-list-item
          :title="$t('menu.admin.data.items.aliases.title')"
          to="/admin/repository-aliases"
          prepend-icon="$mdi-database-eye"
        />

        <v-list-item
          :title="$t('menu.admin.data.items.templates.title')"
          to="/admin/repository-aliases/templates"
          prepend-icon="$mdi-view-grid"
        />

        <v-list-item
          :title="$t('menu.admin.data.items.orphans.title')"
          to="/admin/repository-aliases/orphans"
          prepend-icon="$mdi-bell-outline"
        />
      </v-list-group>

      <v-list-group value="rights">
        <template #activator="{ props }">
          <v-list-item
            :title="$t('menu.admin.rights.title')"
            prepend-icon="$mdi-account"
            v-bind="props"
          />
        </template>

        <v-list-item
          :title="$t('menu.admin.rights.items.customFields.title')"
          to="/admin/custom-fields"
          prepend-icon="$mdi-tag-outline"
        />

        <v-list-item
          :title="$t('menu.admin.rights.items.roles.title')"
          to="/admin/roles"
          prepend-icon="$mdi-account-group"
        />

        <v-list-item
          :title="$t('menu.admin.rights.items.shares.title')"
          to="/admin/elastic-roles"
          prepend-icon="$mdi-account-tag"
        />
      </v-list-group>

      <v-list-group value="configuration">
        <template #activator="{ props }">
          <v-list-item
            :title="$t('menu.admin.configuration.title')"
            prepend-icon="$mdi-wrench"
            v-bind="props"
          />
        </template>

        <v-list-item
          v-tooltip="$t('menu.admin.configuration.items.actions.description')"
          :title="$t('menu.admin.configuration.items.actions.title')"
          to="/admin/actions"
          prepend-icon="$mdi-history"
        >
          <template #append>
            <v-badge :content="$t('menu.admin.configuration.items.actions.badge')" color="primary" inline />
          </template>
        </v-list-item>

        <v-list-item
          :title="$t('menu.admin.configuration.items.activity.title')"
          to="/admin/activity"
          prepend-icon="$mdi-history"
        />

        <v-list-item
          :title="$t('menu.admin.configuration.items.sync.title')"
          to="/admin/sync"
          prepend-icon="$mdi-sync"
        />

        <v-list-item
          :title="$t('menu.admin.configuration.items.logs.title')"
          to="/admin/logs"
          prepend-icon="$mdi-text"
        />
      </v-list-group>
    </v-list>
  </v-navigation-drawer>
</template>

<script setup>
const { isOpen } = storeToRefs(useDrawerStore());
</script>
