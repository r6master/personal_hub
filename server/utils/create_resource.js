// 리소스 테이블에 데이터 생성

const query = require("../query");
const get_file_type = require("./get_file_type");
const create_file = require("./create_file");
const create_thumbnail = require("./create_thumbnail");

module.exports = async ({
  blob,
  updator_id,
  time_updated,
  type,
  title,
  description,
  company_id,
  privacy_level,
  size,
  thumbnail_file,
}) => {
  const file_type = get_file_type(type);
  const file = create_file(blob, false);
  let thumbnail_name = null;

  if (thumbnail_file !== null)
    thumbnail_name = create_thumbnail(thumbnail_file, file.uuid, type);

  const data = {
    ...file,
    thumbnail_name,
    updator_id,
    time_updated,
    title,
    description,
    company_id,
    privacy_level,
    size,
    type: file_type,
  };
  return await query.create_resource(data);
};
