// WINSTON LOGGER 설정
const { addColors, createLogger, format, transports } = require('winston');
const winston = require('winston/lib/winston/config');
const { colorize, combine, timestamp, label, printf } = format;

const customLevels = { error: 0, debug: 1, info: 2};
const customColors = { error: 'red', debug: 'green', info: 'yellow' };
const customFormat = printf(
  ({ level, message, label, timestamp }) =>
    `${timestamp} ${level} ${label ? `[${label}]: ` : ''}${message}`
);

addColors(customColors);

module.exports = fileName =>
  createLogger({
    levels: customLevels,
    transports: [
      new transports.File({
        filename: './logs/zinnospaceClient.log',
        maxsize: 50000000, // 50MB
        format: combine(
          format(info => {
            info.level = info.level.toUpperCase();
            return info;
          })(),
          label({ label: fileName }),
          timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
          customFormat
        ),
      }),
    ],
  });