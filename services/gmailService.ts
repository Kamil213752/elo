
/**
 * Helper to encode string to Base64URL for Gmail API.
 * Handling UTF-8 characters correctly.
 */
function base64UrlEncode(str: string): string {
    return btoa(unescape(encodeURIComponent(str)))
      .replace(/\+/g, '-')
      .replace(/\//g, '_')
      .replace(/=+$/, '');
}

/**
 * Sends a real email using the Gmail API.
 * Requires a valid OAuth 2.0 access token with `https://www.googleapis.com/auth/gmail.send` scope.
 */
export const sendRealEmail = async (accessToken: string, to: string, subject: string, body: string) => {
    try {
        // Construct the raw email message in compliance with RFC 2822
        const emailLines = [
            `To: ${to}`,
            `Subject: =?utf-8?B?${base64UrlEncode(subject)}?=`,
            'Mime-Version: 1.0',
            'Content-Type: text/plain; charset=utf-8',
            '',
            body
        ];
        
        const email = emailLines.join('\n');
        const raw = base64UrlEncode(email);

        const response = await fetch('https://gmail.googleapis.com/gmail/v1/users/me/messages/send', {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${accessToken}`,
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ raw })
        });

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.error?.message || 'Failed to send email via Gmail API');
        }

        return await response.json();
    } catch (error) {
        console.error('Gmail API Error:', error);
        throw error;
    }
};
