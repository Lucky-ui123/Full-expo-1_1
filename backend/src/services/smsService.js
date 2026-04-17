/**
 * smsService.js
 * SMS abstraction layer.
 *
 * Currently logs OTP to console (development mode).
 * To enable a real provider, set SMS_PROVIDER in .env and configure below:
 *   SMS_PROVIDER=twilio | msg91 | fast2sms
 */

const SMS_PROVIDER = process.env.SMS_PROVIDER || 'console';

/**
 * Send an SMS message to a phone number.
 *
 * @param {string} phone   - Recipient phone number (10-digit Indian number)
 * @param {string} message - Message body (include OTP in the message)
 * @returns {Promise<{ success: boolean, provider: string }>}
 */
const sendSMS = async (phone, message) => {
  switch (SMS_PROVIDER) {
    // ─── Twilio ─────────────────────────────────────────────────────
    case 'twilio': {
      // npm install twilio
      // const twilio = require('twilio');
      // const client = twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);
      // await client.messages.create({
      //   body: message,
      //   from: process.env.TWILIO_PHONE_NUMBER,
      //   to: `+91${phone}`,
      // });
      // return { success: true, provider: 'twilio' };
      throw new Error('Twilio not yet configured. Set credentials in .env and uncomment code.');
    }

    // ─── MSG91 ──────────────────────────────────────────────────────
    case 'msg91': {
      // npm install msg91
      // const msg91 = require('msg91')(process.env.MSG91_AUTH_KEY, process.env.MSG91_SENDER_ID, process.env.MSG91_ROUTE);
      // await msg91.send(phone, process.env.MSG91_TEMPLATE_ID, [{ message }]);
      // return { success: true, provider: 'msg91' };
      throw new Error('MSG91 not yet configured. Set credentials in .env and uncomment code.');
    }

    // ─── Fast2SMS ────────────────────────────────────────────────────
    case 'fast2sms': {
      // npm install axios
      // const axios = require('axios');
      // await axios.post('https://www.fast2sms.com/dev/bulkV2', {
      //   route: 'q',
      //   message,
      //   language: 'english',
      //   flash: 0,
      //   numbers: phone,
      // }, {
      //   headers: { authorization: process.env.FAST2SMS_API_KEY }
      // });
      // return { success: true, provider: 'fast2sms' };
      throw new Error('Fast2SMS not yet configured. Set credentials in .env and uncomment code.');
    }

    // ─── Console (default / development) ─────────────────────────────
    default: {
      console.log('');
      console.log('╔══════════════════════════════════════════════════════════════╗');
      console.log('║               📱  SMS SERVICE (DEVELOPMENT MODE)              ║');
      console.log('╟──────────────────────────────────────────────────────────────╢');
      console.log(`║  📞 To     : +91 ${phone.padEnd(46)}║`);
      console.log(`║  💬 Message: ${message.padEnd(46)}║`);
      console.log('╚══════════════════════════════════════════════════════════════╝');
      console.log('');
      return { success: true, provider: 'console' };
    }
  }
};

module.exports = { sendSMS };
