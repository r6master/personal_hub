import React, { Component } from 'react';
import { connect } from 'react-redux';
import { Card, Col, Row, Button, List, Modal } from 'antd';
import { fetchCompanyGroup, fetchLevel, resetLevelData } from '../../actions';
import styles from './GroupSetup.module.css';

class GroupSetup extends Component {
  constructor(props) {
    super(props);
    this.state = {
      selectedItem: {},
      modifyModalVisible: false,
      deleteModalVisible: false
    };
    this.handleItemDelete = this.handleItemDelete.bind(this);
    this.handleItemModify = this.handleItemModify.bind(this);
    this.renderGroupLevelCard = this.renderGroupLevelCard.bind(this);
    this.renderGroupLevelDetail = this.renderGroupLevelDetail.bind(this);
    this.renderModal = this.renderModal.bind(this);
  }

  componentDidMount() {
    this.props.fetchCompanyGroup(this.props.current_user.data.company_id);
    this.props.fetchLevel(this.props.current_user.data.company_id, '1');
  }

  componentWillUnmount() {
    this.props.resetLevelData();
  }

  handleItemDelete() {
    console.log('Delete this item');
    this.setState({ deleteModalVisible: false });
  }

  handleItemModify() {
    console.log('Modify this item');
    this.setState({ modifyModalVisible: false });
  }

  renderGroupLevelDetail(level) {
    const data = this.props.level[`level${level}`];

    if (data) {
      return (
        <List
          footer={
            <div className={styles.FooterContainer}>
              <p>{`${data.length} item(s)`}</p>
              <Button type='primary'>Add</Button>
            </div>
          }
          itemLayout='horizontal'
          dataSource={data}
          renderItem={item => (
            <List.Item actions={[
              <Button
                ghost
                type='primary'
                shape='circle'
                icon='question'
                onClick={() => this.setState({
                  modifyModalVisible: true,
                  selectedItem: { ...item, level, children: this.props.level[`level${level + 1}`] },
                })
                }
              />,
              <Button
                ghost
                type='danger'
                shape='circle'
                icon='delete'
                onClick={() => this.setState({
                  deleteModalVisible: true,
                  selectedItem: { ...item, level }
                })
                }
              />
            ]}>
              <List.Item.Meta
                title={item.name}
                onClick={() => this.props.fetchLevel(item.id, level + 1)}
                className={styles.ListTitle}
              />
            </List.Item>
          )}
        />
      );
    }

    return null;
  }

  renderGroupLevelCard() {
    const sortByLevel = this.props.company_group.data.sort((a, b) => a.level - b.level);
    return sortByLevel.map(({ id, name, level }) => (
      <Col
        key={id}
        xs={24}
        sm={24}
        md={12}
        lg={6}
        xl={6}
      >
        <Card
          bordered={false}
          title={`Level ${level} - ${name}`}
          style={{ width: '20em' }}
        >
          {this.renderGroupLevelDetail(level)}
        </Card>
      </Col>
    ));
  }

  renderModal(type) {
    return (
      <Modal
        centered
        title={type}
        okText={type === 'modify' ? 'Save' : 'Delete'}
        okType={type === 'modify' ? 'primary' : 'danger'}
        visible={this.state[`${type}ModalVisible`]}
        onOk={type === 'modify' ? this.handleItemModify : this.handleItemDelete}
        onCancel={() => this.setState({ [`${type}ModalVisible`]: false })}
      >
        <p>Level: {this.state.selectedItem.level}</p>
        <p>Name: {this.state.selectedItem.name}</p>
      </Modal>
    );
  }

  render() {
    console.log(this.state.selectedItem);
    return (
      <Row gutter={16}>
        {this.renderGroupLevelCard()}
        {this.renderModal('modify')}
        {this.renderModal('delete')}
      </Row>
    );
  }
}

function mapStateToProps({ current_user, company_group, level }) {
  return {
    current_user,
    company_group,
    level
  };
}

export default connect(mapStateToProps, { fetchCompanyGroup, fetchLevel, resetLevelData })(GroupSetup);