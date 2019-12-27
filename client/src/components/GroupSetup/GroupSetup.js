import axios from 'axios';
import React, { Component } from 'react';
import { connect } from 'react-redux';
import { reduxForm, Field } from 'redux-form';
import { Button, Card, List, Modal, Form, Input, message, Tooltip } from 'antd';
import * as actions from '../../actions';
import styles from './GroupSetup.module.css';

const levelNameInput = ({ input }) => {
  return (
    <Input
      {...input}
      autoComplete='off'
      style={{ width: '10rem' }}
    />
  );
};

const token = localStorage.getItem('token');

class GroupSetup extends Component {
  constructor(props) {
    super(props);
    this.state = {
      selectedGroupLevel1: null,
      selectedGroupLevel2: null,
      selectedGroupLevel3: null,
      selectedGroupLevel4: null,
      addModalLevel: null,
      addModalOpen: false,
      modifyModalOpen: false,
      deleteModalOpen: false,
      tooltipVisible: false,
      tooltipIndex: null
    };
    this.handleNewFormSubmit = this.handleNewFormSubmit.bind(this);
    this.handleFormEdit = this.handleFormEdit.bind(this);
    this.fetchGroupLevelData = this.fetchGroupLevelData.bind(this);
    this.renderGroupLevelCard = this.renderGroupLevelCard.bind(this);
    this.renderGroupLevel1Data = this.renderGroupLevel1Data.bind(this);
    this.renderGroupLevel2Data = this.renderGroupLevel2Data.bind(this);
    this.renderGroupLevel3Data = this.renderGroupLevel3Data.bind(this);
    this.renderGroupLevel4Data = this.renderGroupLevel4Data.bind(this);
    this.renderActions = this.renderActions.bind(this);
    this.renderModal = this.renderModal.bind(this);
  }

  async componentDidMount() {
    this.fetchGroupLevelData();
    await this.props.fetchCompanyGroup(this.props.current_user.data.company_id);
  }

  async handleNewFormSubmit({ newLevel }) {
    const { addModalLevel } = this.state;

    try {
      await axios.post(
        '/api/group_level',
        {
          level: addModalLevel,
          id: addModalLevel === 1 ? this.props.current_user.data.company_id : this.state[`selectedGroupLevel${addModalLevel - 1}`].id,
          name: newLevel,
          description: ''
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      await this.props.reset();
      await this.fetchGroupLevelData();
      await this.setState({
        addModalOpen: false,
        selectedGroupLevel1: null,
        selectedGroupLevel2: null,
        selectedGroupLevel3: null,
        selectedGroupLevel4: null
      });
      message.success('Group level item has been added successfully!');
    } catch (err) {
      console.error(err);
      message.error('Unexpected error. Group level item cannot be added.');
    }
  }

  async handleFormEdit({ name }) {
    const { id, level } = this.props.group_level.selected_group_level_item;

    try {
      await axios.put(`/api/group_level?level=${level}`, { name, id }, { headers: { Authorization: `Bearer ${token}` } });
      await this.props.reset();
      await this.fetchGroupLevelData();
      await this.setState({
        modifyModalOpen: false,
        selectedGroupLevel1: null,
        selectedGroupLevel2: null,
        selectedGroupLevel3: null,
        selectedGroupLevel4: null
      });
      message.success('Group level item has been updated successfully!');
    } catch (err) {
      console.error(err);
      message.error('Unexpected error. Group level item cannot be updated.');
    }
  }

  async fetchGroupLevelData() {
    await this.props.fetchGroupLevel1Data(this.props.current_user.data.company_id);
    await this.props.resetLevelData(2);
    await this.props.resetLevelData(3);
    await this.props.resetLevelData(4);
  }

  renderGroupLevelCard() {
    return this.props.company_group.data.map(({ name }, index) => (
      <div key={index}>
        <p>{this.props.group_level[`level_${index + 1}_data`].length} item(s)</p>
        <Card
          hoverable={false}
          title={`Level ${index + 1}: ${name}`}
          extra={
            <Tooltip
              visible={this.state.tooltipVisible && this.state.tooltipIndex === index}
              title='Please select a parent first!'
            >
              <Button
                icon='plus'
                shape='circle'
                onClick={() => {
                  if (this.state[`selectedGroupLevel${index}`] === null) {
                    this.setState({ tooltipVisible: true, tooltipIndex: index });
                  } else {
                    this.setState({ addModalOpen: true, addModalLevel: index + 1, tooltipVisible: false });
                  }
                }}
              />
            </Tooltip>
          }
          style={{ width: '20rem' }}
        >
          {this[`renderGroupLevel${index + 1}Data`]()}
        </Card>
      </div>
    ));
  }

  renderGroupLevel1Data() {
    return (
      <List
        dataSource={this.props.group_level.level_1_data}
        renderItem={(item, index) => (
          <List.Item
            actions={this.renderActions(1, index, item)}
            className={this.state.selectedGroupLevel1 && this.state.selectedGroupLevel1.index === index ? `${styles.ListItem} ${styles.ActiveItem}` : styles.ListItem}
            onClick={async () => {
              this.setState({ selectedGroupLevel1: { ...item, index }, selectedGroupLevel2: null, selectedGroupLevel3: null, selectedGroupLevel4: null, tooltipVisible: false });
              await this.props.setGroupLevelItem({ ...item, level: 1 });
              await this.props.fetchGroupLevel2Data(item.id);
              await this.props.resetLevelData(3);
              await this.props.resetLevelData(4);
            }}
          >
            <List.Item.Meta title={item.name} />
          </List.Item>
        )}
      />
    );
  }

  renderGroupLevel2Data() {
    return (
      <List
        dataSource={this.props.group_level.level_2_data}
        renderItem={(item, index) => (
          <List.Item
            actions={this.renderActions(2, index, item)}
            className={this.state.selectedGroupLevel2 && this.state.selectedGroupLevel2.index === index ? `${styles.ListItem} ${styles.ActiveItem}` : styles.ListItem}
            onClick={async () => {
              this.setState({ selectedGroupLevel2: { ...item, index }, selectedGroupLevel3: null, selectedGroupLevel4: null, tooltipVisible: false });
              await this.props.setGroupLevelItem({ ...item, level: 2 });
              await this.props.fetchGroupLevel3Data(item.id);
              await this.props.resetLevelData(4);
            }}
          >
            <List.Item.Meta title={item.name} />
          </List.Item>
        )}
      />
    );
  }

  renderGroupLevel3Data() {
    return (
      <List
        dataSource={this.props.group_level.level_3_data}
        renderItem={(item, index) => (
          <List.Item
            actions={this.renderActions(3, index, item)}
            className={this.state.selectedGroupLevel3 && this.state.selectedGroupLevel3.index === index ? `${styles.ListItem} ${styles.ActiveItem}` : styles.ListItem}
            onClick={async () => {
              this.setState({ selectedGroupLevel3: { ...item, index }, selectedGroupLevel4: null, tooltipVisible: false });
              await this.props.setGroupLevelItem({ ...item, level: 3 });
              await this.props.fetchGroupLevel4Data(item.id);
            }}
          >
            <List.Item.Meta title={item.name} />
          </List.Item>
        )}
      />
    );
  }

  renderGroupLevel4Data() {
    return (
      <List
        dataSource={this.props.group_level.level_4_data}
        renderItem={(item, index) => (
          <List.Item
            actions={this.renderActions(4, index, item)}
            className={this.state.selectedGroupLevel4 && this.state.selectedGroupLevel4.index === index ? `${styles.ListItem} ${styles.ActiveItem}` : styles.ListItem}
            onClick={() => {
              this.setState({ selectedGroupLevel4: { ...item, index }, tooltipVisible: false });
              this.props.setGroupLevelItem({ ...item, level: 4 });
            }}
          >
            <List.Item.Meta title={item.name} />
          </List.Item>
        )}
      />
    );
  }

  renderActions(level, index) {
    if (this.state[`selectedGroupLevel${level}`] && this.state[`selectedGroupLevel${level}`].index === index) {
      return [
        <Button
          ghost
          icon='edit'
          type='primary'
          onClick={() => this.setState({ modifyModalOpen: true })}
        />,
        < Button
          ghost
          icon='delete'
          type='danger'
          onClick={() => this.setState({ deleteModalOpen: true })}
        />
      ];
    }

    return null;
  }

  renderModal(type) {
    if (this.props.group_level) {
      const { level, name, id } = this.props.group_level.selected_group_level_item;
      const parentId = `l${level - 1}_id`;
      const childrenData = this.props.group_level[`level_${level + 1}_data`] || [];
      const parentData = this.props.group_level[`level_${level - 1}_data`]
        ? this.props.group_level[`level_${level - 1}_data`].filter(({ id }) => id === this.props.group_level.selected_group_level_item[parentId])
        : [];
      const modalContent = () => {
        if (type === 'modify') {
          return (
            <div>
              <p>Level: {level}</p>
              {parentData.length > 0 ? (
                <ul style={{ padding: 0, listStylePosition: 'inside' }}>
                  Parent: {parentData.map(({ id, name }) => <li key={id}>{name}</li>)}
                </ul>
              ) : null}
              {childrenData.length > 0 ? (
                <ul style={{ padding: 0, listStylePosition: 'inside' }}>
                  Children: {childrenData.map(({ id, name }) => <li key={id}>{name}</li>)}
                </ul>
              ) : null}
              <Form onSubmit={this.props.handleSubmit(this.handleFormEdit)}>
                <Form.Item>
                  <label>Name: </label>
                  <Field
                    name='name'
                    component={levelNameInput}
                  />
                </Form.Item>
                <Form.Item>
                  <Button
                    type='primary'
                    htmlType='submit'
                    className={styles.ActionButton}
                  >
                    Save
                </Button>
                  <Button onClick={() => this.setState({ modifyModalOpen: false })}>
                    Cancel
                  </Button>
                </Form.Item>
              </Form>
            </div>
          );
        }

        if (type === 'delete') {
          return (
            <div>
              <p>Level: {level}</p>
              {parentData.length > 0 ? (
                <ul style={{ padding: 0, listStylePosition: 'inside' }}>
                  Parent: {parentData.map(({ id, name }) => <li key={id}>{name}</li>)}
                </ul>
              ) : null}
              {childrenData.length > 0 ? (
                <ul style={{ padding: 0, listStylePosition: 'inside' }}>
                  Children: {childrenData.map(({ id, name }) => <li key={id}>{name}</li>)}
                </ul>
              ) : null}
              <p>Name: {name}</p>
              <Button
                type='danger'
                className={styles.ActionButton}
                onClick={async () => {
                  try {
                    await axios.delete(`/api/group_level?level=${level}`, { headers: { Authorization: `Bearer ${token}` }, data: { id } });
                    await this.fetchGroupLevelData();
                    this.setState({
                      deleteModalOpen: false,
                      selectedGroupLevel1: null,
                      selectedGroupLevel2: null,
                      selectedGroupLevel3: null,
                      selectedGroupLevel4: null
                    });
                    message.success('Group level item has been deleted successfully!');
                  } catch (err) {
                    console.error(err);
                    message.error('Unexpected error. Group level item cannot be deleted.');
                  }
                }}
              >
                Delete
              </Button>
              <Button onClick={() => this.setState({ deleteModalOpen: false })}>Cancel</Button>
            </div>
          );
        }

        if (type === 'add') {
          return (
            <div>
              <p>Level: {this.state.addModalLevel}</p>
              {this.state[`selectedGroupLevel${this.state.addModalLevel - 1}`] ? (
                <ul style={{ padding: 0, listStylePosition: 'inside' }}>
                  Parent: {this.state[`selectedGroupLevel${this.state.addModalLevel - 1}`].name}
                </ul>
              ) : null}
              <Form onSubmit={this.props.handleSubmit(this.handleNewFormSubmit)}>
                <Form.Item>
                  <label>Name: </label>
                  <Field
                    name='newLevel'
                    component={levelNameInput}
                  />
                </Form.Item>
                <Form.Item>
                  <Button
                    type='primary'
                    htmlType='submit'
                    className={styles.ActionButton}
                  >
                    Add
                </Button>
                  <Button onClick={() => this.setState({ addModalOpen: false })}>
                    Cancel
                </Button>
                </Form.Item>
              </Form>
            </div>
          );
        }

        return null;
      };

      return (
        <Modal
          destroyOnClose
          title={`${type} item`}
          footer={null}
          visible={this.state[`${type}ModalOpen`]}
          onOk={() => this.setState({ [`${type}ModalOpen`]: false })}
          onCancel={() => this.setState({ [`${type}ModalOpen`]: false })}
        >
          {modalContent()}
        </Modal>
      );
    }

    return null;
  }

  render() {
    return (
      <div className={styles.Container}>
        {this.renderGroupLevelCard()}
        {this.renderModal('modify')}
        {this.renderModal('delete')}
        {this.renderModal('add')}
      </div>
    );
  }
}

function mapStateToProps({ current_user, company_group, group_level }) {
  return {
    current_user,
    company_group,
    group_level,
    initialValues: { name: group_level.selected_group_level_item.name }
  };
}

export default connect(mapStateToProps, actions)(reduxForm({ form: 'form', enableReinitialize: true })(GroupSetup));