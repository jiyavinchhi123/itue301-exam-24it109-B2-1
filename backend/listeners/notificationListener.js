const parcelEvents = require('../events/parcelEvents');

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

let isListenerRegistered = false;

/**
 * Registers the asynchronous parcel-booked notification listener once.
 * Simulates a 2-second SMS notification without blocking the HTTP response.
 */
function registerNotificationListener() {
  if (isListenerRegistered) {
    return;
  }

  parcelEvents.on('parcel-booked', async ({ trackingId, destinationCity, email }) => {
    try {
      console.log(`[NOTIFY] start - ${trackingId} - ${new Date().toISOString()}`);
      await delay(2000);
      console.log(`[NOTIFY] done - ${trackingId} - ${new Date().toISOString()}`);
      // Destination & recipient available for future SMS/email provider integration:
      void destinationCity;
      void email;
    } catch (err) {
      console.error(`[NOTIFY] error - ${trackingId} - ${err.message}`);
    }
  });

  isListenerRegistered = true;
}

registerNotificationListener();

module.exports = registerNotificationListener;
