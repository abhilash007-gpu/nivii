import { todayDateKey } from '@/lib/dateUtils';
import { usePlannerStore } from '@/store/plannerStore';
import { toast } from 'sonner';

export async function exportWorkspaceBackup(): Promise<void> {
  const json = usePlannerStore.getState().exportStateJson();
  if (window.niviiDesktop) {
    const res = await window.niviiDesktop.exportBackupJson(json);
    if (res.saved) toast.success('Workspace backup exported');
    return;
  }
  const blob = new Blob([json], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `nivii-backup-${todayDateKey()}.json`;
  a.click();
  URL.revokeObjectURL(url);
  toast.success('Workspace backup downloaded');
}

export async function importWorkspaceBackup(): Promise<void> {
  const importStateJson = usePlannerStore.getState().importStateJson;

  if (window.niviiDesktop) {
    const res = await window.niviiDesktop.importBackupJson();
    if (!res.canceled && res.data) {
      const result = importStateJson(res.data);
      if (result.ok) toast.success('Backup imported successfully');
      else toast.error(result.error || 'Import failed');
    } else if (res.error) {
      toast.error(res.error);
    }
    return;
  }

  const input = document.createElement('input');
  input.type = 'file';
  input.accept = '.json,application/json';
  input.onchange = async () => {
    const file = input.files?.[0];
    if (!file) return;
    if (file.size > 20 * 1024 * 1024) {
      toast.error('Backup file exceeds 20 MB limit.');
      return;
    }
    const text = await file.text();
    const result = importStateJson(text);
    if (result.ok) toast.success('Backup imported successfully');
    else toast.error(result.error || 'Import failed');
  };
  input.click();
}
