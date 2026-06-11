 <template>
  <!--<div class="p-4">
    <a-card>
      <template #title>
        <div class="header-row">
          <span>{{ pageTitle }}</span>
          <a-button @click="goBack">返回</a-button>
        </div>
      </template>

      <a-form v-if="formModel" layout="vertical">
        <h3 class="section-title">基本信息</h3>
        <a-row :gutter="16">
          <a-col :span="12">
            <a-form-item label="任务编码">
              <a-input :value="formModel.code" disabled placeholder="保存后自动生成"  />
            </a-form-item>
          </a-col>
          <a-col :span="12">
            <a-form-item label="申请人">
              <a-input :value="formModel.applicant" disabled />
            </a-form-item>
          </a-col>
          <a-col :span="12">
            <a-form-item label="申请部门">
              <a-input :value="formModel.applyDept" disabled />
            </a-form-item>
          </a-col>
          <a-col :span="12">
            <a-form-item label="申请时间">
              <a-input :value="formModel.applyTime" disabled />
            </a-form-item>
          </a-col>
        </a-row>
        <a-row :gutter="16">
          <a-col :span="12">
            <a-form-item label="任务类型" required>
              <a-select v-model:value="formModel.taskType" :disabled="isReadonly">
                
              </a-select>
            </a-form-item>
          </a-col>
          <a-col :span="12">
            <a-form-item label="发布方式" required>
              <a-select v-model:value="formModel.publishType" :disabled="isReadonly">
                <a-select-option value="指派任务">指派任务</a-select-option>
                <a-select-option value="认领任务">认领任务</a-select-option>
                <a-select-option value="主动任务">主动任务</a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
          <a-col :span="12">
            <a-form-item label="所属项目" required>
              <a-select v-model:value="formModel.projectId" :disabled="isReadonly" @change="onProjectSelect">
                <a-select-option v-for="item in projectList" :key="item.id" :value="item.id">
                  {{ item.name }}
                </a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
          <a-col :span="12">
            <a-form-item label="优先级" required>
              <a-select v-model:value="formModel.priority" :disabled="isReadonly">
                <a-select-option value="高">高</a-select-option>
                <a-select-option value="中">中</a-select-option>
                <a-select-option value="低">低</a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
          <a-col v-if="formModel.publishType !== '认领任务'" :span="12">
            
          </a-col>
          <a-col :span="24">
            <a-form-item label="任务标题" required>
              <a-input v-model:value="formModel.title" :disabled="isReadonly" />
            </a-form-item>
          </a-col>
          <a-col :span="24">
            <a-form-item label="任务描述" required>
              <a-textarea v-model:value="formModel.description" :disabled="isReadonly" :rows="4" />
            </a-form-item>
          </a-col>
          <a-col :span="24">
            <a-form-item label="交付成果要求" required>
              <a-textarea v-model:value="formModel.deliverables" :disabled="isReadonly" :rows="3" />
            </a-form-item>
          </a-col>
          <a-col :span="24">
            <a-form-item label="交付成果" required>
              <a-textarea v-model:value="formModel.result" :disabled="isReadonly" :rows="3" />
            </a-form-item>
          </a-col>
        </a-row>

        <div class="footer-actions">
          <a-button @click="goBack">返回</a-button>
          <a-button v-if="!isReadonly" type="primary" @click="handleSave">{{ mode === 'edit' ? '保存修改' : '发布任务' }}</a-button>
        </div>
      </a-form>
    </a-card>
  </div>-->
</template> 

<script lang="ts" setup>

</script>

<style scoped>
.p-4 {
  padding: 1rem;
}
.mb-4 {
  margin-bottom: 1rem;
}
.header-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.section-title {
  font-size: 16px;
  font-weight: 700;
  margin: 12px 0 16px;
  padding-bottom: 8px;
  border-bottom: 1px solid var(--ant-color-border-secondary);
}
.footer-actions {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
}
</style>
