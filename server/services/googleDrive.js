const DRIVE_UPLOAD_BASE = 'https://www.googleapis.com/upload/drive/v3/files';

const buildMultipartBody = ({ metadata, content }) => {
    const boundary = `canvas-boundary-${Date.now()}-${Math.random().toString(16).slice(2)}`;

    const body = [
        `--${boundary}`,
        'Content-Type: application/json; charset=UTF-8',
        '',
        JSON.stringify(metadata),
        `--${boundary}`,
        'Content-Type: application/json; charset=UTF-8',
        '',
        content,
        `--${boundary}--`,
        ''
    ].join('\r\n');

    return { boundary, body };
};

export const syncCanvasToDrive = async ({ accessToken, canvas, driveFileId, folderId }) => {
    if (!accessToken) {
        throw new Error('A Google access token is required to sync to Drive.');
    }

    const metadata = {
        name: `${canvas.name || canvas.canvasId}.json`,
        mimeType: 'application/json',
    };

    if (folderId) {
        metadata.parents = [folderId];
    }

    const content = JSON.stringify({
        canvasId: canvas.canvasId,
        name: canvas.name,
        items: canvas.items,
        syncedAt: new Date().toISOString()
    }, null, 2);

    const { boundary, body } = buildMultipartBody({ metadata, content });
    const endpoint = driveFileId
        ? `${DRIVE_UPLOAD_BASE}/${driveFileId}?uploadType=multipart&fields=id,name,webViewLink`
        : `${DRIVE_UPLOAD_BASE}?uploadType=multipart&fields=id,name,webViewLink`;

    const response = await fetch(endpoint, {
        method: driveFileId ? 'PATCH' : 'POST',
        headers: {
            Authorization: `Bearer ${accessToken}`,
            'Content-Type': `multipart/related; boundary=${boundary}`
        },
        body
    });

    if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Google Drive sync failed: ${errorText}`);
    }

    return response.json();
};