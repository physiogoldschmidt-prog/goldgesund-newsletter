exports.handler = async function(event) {
  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, body: 'Method Not Allowed' };
  }

  const { email, firstname } = JSON.parse(event.body || '{}');
  if (!email) return { statusCode: 400, body: JSON.stringify({ error: 'Email fehlt' }) };

  const body = {
    email,
    listIds: [5],
    updateEnabled: true,
    attributes: {}
  };
  if (firstname) body.attributes.FIRSTNAME = firstname;

  const res = await fetch('https://api.brevo.com/v3/contacts', {
    method: 'POST',
    headers: {
      'accept': 'application/json',
      'content-type': 'application/json',
      'api-key': process.env.BREVO_API_KEY
    },
    body: JSON.stringify(body)
  });

  const status = res.status;
  if (status === 201 || status === 204) return { statusCode: 200, body: JSON.stringify({ ok: true }) };
  if (status === 400) {
    const data = await res.json();
    if (data.code === 'duplicate_parameter') return { statusCode: 200, body: JSON.stringify({ ok: true, duplicate: true }) };
  }
  return { statusCode: 500, body: JSON.stringify({ error: 'Fehler' }) };
};
