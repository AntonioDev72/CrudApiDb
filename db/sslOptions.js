const fs = require('fs');
const path = require('path');

function getSslOptions(isSslEnabled) {
  if (!isSslEnabled) {
    return undefined;
  }

  const caPath = path.join(__dirname, 'ca.pem');

  if (fs.existsSync(caPath)) {
    return {
      ca: fs.readFileSync(caPath, 'utf8'),
      rejectUnauthorized: true,
    };
  }

  return { rejectUnauthorized: true };
}

module.exports = { getSslOptions };
