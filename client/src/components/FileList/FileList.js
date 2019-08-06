import React, { Component } from 'react';
import { connect } from 'react-redux';
import ReactLoading from 'react-loading';
import { Col, Menu, Icon, Typography } from 'antd';
import { fetchFileList } from '../../actions';
import styles from './FileList.module.css';

const { Item } = Menu;
const menu = [
  { name: 'CAD', type_id: '9d3447fc-e4b5-4687-9f69-017cdee3a7b8' },
  { name: 'Guide', type_id: '651dfce3-7412-4982-b4de-0fcf27036609' },
  { name: 'Image', type_id: 'be3cda23-f2cc-4c33-9e40-10a6ffac5977' }
];

class FileList extends Component {
  state = {
    selected_menu: 'CAD',
    selected_type_id: '9d3447fc-e4b5-4687-9f69-017cdee3a7b8'
  };

  componentDidMount() {
    this.props.fetchFileList(this.state.selected_type_id);
  }

  componentDidUpdate(prevProps, prevState) {
    if (prevState.selected_type_id !== this.state.selected_type_id) {
      this.props.fetchFileList(this.state.selected_type_id);
    }
  }

  handleMenuClick = e => {
    this.setState({ selected_menu: e.key });
  }

  renderLoader() {
    const { is_fetching } = this.props.file_list;

    if (is_fetching) {
      return (
        <div className={styles.LoaderContainer}>
          <ReactLoading
            type='spinningBubbles'
            color='black'
            height={100}
            width={50}
          />
        </div>
      );
    }
    return null;
  }

  renderMenu() {
    return (
      <Menu onClick={this.handleMenuClick} selectedKeys={[this.state.selected_menu]} mode='horizontal'>
        {menu.map(({ name, type_id }) => <Item onClick={() => this.setState({ selected_type_id: type_id })} key={name}>{name}</Item>)}
      </Menu>
    );
  }

  renderFileList() {
    const { data } = this.props.file_list;

    // Don't show the list if the data array is empty
    if (data.length > 0) {
      return data.map(file => {
        // Show file icon if file object is ready
        if (file) {
          return (
            <Col
              xl={3}
              lg={3}
              md={4}
              sm={6}
              xs={6}
              key={file.file_id}
              className={styles.FileIconCol}
              onClick={() => console.log(file)}
            >
              <Icon
                type='file'
                className={styles.FileIcon}
              />
              <Typography className={styles.FileText}>{file.meta.map(data => data.file_name)}</Typography>
            </Col>
          );
        }

        return null;
      });
    }

    return null;
  }

  render() {
    return (
      <div>
        {this.renderMenu()}
        {this.renderLoader()}
        {this.renderFileList()}
      </div>
    );
  }
}

const mapStateToProps = ({ file_list }) => {
  return {
    file_list
  };
};

export default connect(mapStateToProps, { fetchFileList })(FileList);