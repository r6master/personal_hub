import React, { Component } from 'react';
import { connect } from 'react-redux';
import { Typography, Row, Col, Menu, Spin, Icon } from 'antd';
import { fetchFileList, fetchFileTypeId } from '../../actions';
import FileIcon from '../FileIcon/FileIcon';
import FileData from '../FileData/FileData';
import styles from './Resource.module.css';

const { Title } = Typography;
const { Item } = Menu;
const menu = [
  { name: 'Model', type_id: '9d3447fc-e4b5-4687-9f69-017cdee3a7b8' },
  { name: 'Image', type_id: 'be3cda23-f2cc-4c33-9e40-10a6ffac5977' }
];

class Resource extends Component {
  state = {
    selected_menu: 'Model'
  };

  componentDidMount() {
    this.props.fetchFileList('9d3447fc-e4b5-4687-9f69-017cdee3a7b8');
    this.props.fetchFileTypeId('9d3447fc-e4b5-4687-9f69-017cdee3a7b8');
  }

  componentDidUpdate(prevProps) {
    if (this.props.file_list.type_id !== prevProps.file_list.type_id) {
      this.props.fetchFileList(this.props.file_list.type_id);
      this.props.fetchFileTypeId(this.props.file_list.type_id);
    }
  }

  handleMenuClick = e => {
    this.setState({ selected_menu: e.key });
  }

  renderLoader() {
    const { is_fetching } = this.props.file_list;

    // Show loading icon while file list is being fetched
    if (is_fetching) {
      return (
        <div className={styles.LoaderContainer}>
          <Spin indicator={<Icon type='loading' />} />
        </div>
      );
    }

    return null;
  }

  renderMenu() {
    return (
      <Menu
        onClick={this.handleMenuClick}
        selectedKeys={[this.state.selected_menu]}
        mode='horizontal'
      >
        {menu.map(({ name, type_id }) => <Item onClick={() => this.props.fetchFileTypeId(type_id)} key={name}>{name}</Item>)}
      </Menu>
    );
  }

  render() {
    return (
      <div>
        <Title level={3}>Resource Management</Title>
        {/* Gutter is the space or gap between each columns inside a row */}
        <Row gutter={16}>
          {/* Out of 24(100%), decide how many columns(%) each component will use to display on each screen sizes. EX) Col will use 75% (18/24) of the row to render itself on screen sizes that are xl and lg */}
          <Col xl={18} lg={18} md={16} sm={12} xs={24}>
            {this.renderMenu()}
            {this.renderLoader()}
            <FileIcon />
          </Col>
          <Col xl={6} lg={6} md={8} sm={12} xs={24}>
            <FileData />
          </Col>
        </Row>
      </div>
    );
  }
}

const mapStateToProps = ({ file_list }) => {
  return {
    file_list
  };
};

export default connect(mapStateToProps, { fetchFileList, fetchFileTypeId })(Resource);