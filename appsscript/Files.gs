/**
 * Files.gs — Drive upload + preflight.
 * Students upload as base64 (from the client FileReader). We decode and
 * write into /DT Fabrication/{year}/{student_email}/{job_id}/
 */

function Files_upload(base64, name, actor) {
  if (!actor || actor === 'anonymous@public') {
    throw new Error('You must be signed in to upload files.');
  }
  if (typeof ReadyLoop_mode_ === 'function' && ReadyLoop_mode_() !== 'SCHOOL_INTERNAL') {
    throw new Error('Drive upload is only available in SCHOOL_INTERNAL mode. Public demo uses file references only.');
  }
  var folderId = getConfig_('READYLOOP_DRIVE_FOLDER_ID', getConfig_('DRIVE_FOLDER_ID', ''));
  if (!folderId) throw new Error('READYLOOP_DRIVE_FOLDER_ID or DRIVE_FOLDER_ID script property is not set.');
  var root = DriveApp.getFolderById(folderId);

  // Organise uploads by year-month then student email for easy bulk management.
  var month = Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyy-MM');
  var monthFolder = Files_ensureFolder_(root, month);
  var userFolder = Files_ensureFolder_(monthFolder, actor || 'anonymous');
  var bytes = Utilities.base64Decode(base64);
  var blob = Utilities.newBlob(bytes, 'application/octet-stream', name);
  var file = userFolder.createFile(blob);
  var sharingFailed = false;
  try {
    file.setSharing(DriveApp.Access.DOMAIN_WITH_LINK, DriveApp.Permission.VIEW);
  } catch (sharingErr) {
    sharingFailed = true;
    Audit_append({ action: 'file_sharing_failed', meta: { name: name, driveId: file.getId(), error: String(sharingErr) } }, actor);
    // Continue — file exists but may not be accessible via the link; technician can fix manually.
  }
  Audit_append({ action: 'file_upload', meta: { name: name, driveId: file.getId() } }, actor);
  return { driveId: file.getId(), name: name, url: file.getUrl(), sharingFailed: sharingFailed };
}

function Files_ensureFolder_(parent, name) {
  var it = parent.getFoldersByName(name);
  if (it.hasNext()) return it.next();
  return parent.createFolder(name);
}

// Very light preflight — real rules live in the client and are duplicated
// here only to reject obviously wrong uploads server-side.
var VECTOR_EXT = ['.svg', '.dxf', '.af', '.afdesign'];
var STL_EXT    = ['.stl', '.3mf'];

function Files_preflight(name, machineKind) {
  var lower = (name || '').toLowerCase();
  var ok = false;
  if (machineKind === 'laser') ok = VECTOR_EXT.some(function (e) { return lower.endsWith(e); });
  else if (machineKind === 'printer') ok = STL_EXT.some(function (e) { return lower.endsWith(e); });
  return { ok: ok, name: name, machineKind: machineKind };
}
