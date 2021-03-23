// 리소스 테이블에 데이터 생성

const query = require('../query');
const get_file_type = require('./get_file_type');

module.exports = async ({
  updator_id,
  time_updated,
  type,
  title,
  description,
  company_id,
  privacy_level,
  folder,
  uuid,
  file_name,
  thumbnail_name,
  size,
}) => {
  const file_type = get_file_type(type);
  const data = {
    updator_id,
    time_updated,
    title,
    description,
    company_id,
    privacy_level,
    folder,
    uuid,
    file_name,
    thumbnail_name,
    size,
    type: file_type,
  };
  return await query.create_resource(data);
};
