const parcelEvents = require('../events/parcelEvents');

parcelEvents.on('parcel-booked', async ({ trackingId, destinationCity, customerEmail }) => {
  try {
    console.log(
      `[NOTIFY] start | ${new Date().toISOString()} | Sending SMS notification for ${trackingId} (${destinationCity}) to ${customerEmail}`
    );

    await new Promise((resolve) => setTimeout(resolve, 2000));

    console.log(
      `[NOTIFY] done  | ${new Date().toISOString()} | Notification delivered for ${trackingId}`
    );
  } catch (err) {
    console.error(
      `[NOTIFY] error | ${new Date().toISOString()} | Failed notification for ${trackingId}: ${err.message}`
    );
  }
});
