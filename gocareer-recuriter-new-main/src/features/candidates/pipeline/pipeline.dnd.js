export const DND_APP_ID = 'application/x-gocareer-app-id';
export const DND_STAGE = 'application/x-gocareer-stage';

export function setDragAppData(dataTransfer, appId, fromStage) {
  if (!dataTransfer) return;
  dataTransfer.setData(DND_APP_ID, appId);
  dataTransfer.setData(DND_STAGE, fromStage || '');
  dataTransfer.effectAllowed = 'move';
}

export function readDragAppId(dataTransfer) {
  if (!dataTransfer) return null;
  return dataTransfer.getData(DND_APP_ID) || null;
}
