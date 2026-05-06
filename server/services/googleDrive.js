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

export const syncCanvasToDrive = async ({ accessToken, fileName, base64Data, driveFileId, folderId }) => {
    if (!accessToken) {
        throw new Error('A Google access token is required to sync to Drive.');
    }

    const metadata = {
        name: `${fileName || 'design'}.pdf`,
        mimeType: 'application/pdf',
    };

    if (folderId) {
        metadata.parents = [folderId];
    }

    // Convert base64 to Buffer
    const content = Buffer.from(base64Data, 'base64');

    const boundary = `canvas-boundary-${Date.now()}`;
    const header = [
        `--${boundary}`,
        'Content-Type: application/json; charset=UTF-8',
        '',
        JSON.stringify(metadata),
        `--${boundary}`,
        'Content-Type: application/pdf',
        '',
        ''
    ].join('\r\n');
    
    const footer = `\r\n--${boundary}--`;
    
    // Combine binary data with multipart headers
    const body = Buffer.concat([
        Buffer.from(header, 'utf8'),
        content,
        Buffer.from(footer, 'utf8')
    ]);

    const endpoint = driveFileId
        ? `${DRIVE_UPLOAD_BASE}/${driveFileId}?uploadType=multipart&fields=id,name,webViewLink`
        : `${DRIVE_UPLOAD_BASE}?uploadType=multipart&fields=id,name,webViewLink`;

    const response = await fetch(endpoint, {
        method: driveFileId ? 'PATCH' : 'POST',
        headers: {
            Authorization: `Bearer ${accessToken}`,
            'Content-Type': `multipart/related; boundary=${boundary}`,
            'Content-Length': body.length
        },
        body
    });

    if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Google Drive sync failed: ${errorText}`);
    }

    return response.json();
};