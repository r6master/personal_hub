// 리소스 테이블에 데이터 생성

const query = require('../query');
const get_file_type = require('./get_file_type');
const create_file = require('./create_file');

module.exports = async ({
  blob,
  updator_id,
  time_updated,
  type,
  title,
  description,
  company_id,
  privacy_level,
  file_name,
  size
}) => {
  const file_type = get_file_type(type);
  const file = create_file(blob,false);
  const data = {
    uuid: file.uuid,
    updator_id,
    time_updated,
    title,
    description,
    company_id,
    privacy_level,
    file_name,
    size,
    type: file_type,
    folder: type
  };
  return await query.create_resource(data);
};
