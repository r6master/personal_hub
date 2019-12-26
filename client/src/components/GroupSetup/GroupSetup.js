import React, { Component } from 'react';
import { connect } from 'react-redux';
import { Button, Card, List, Modal } from 'antd';
import { fetchCompanyGroup, fetchGroupLevel1Data, fetchGroupLevel2Data, fetchGroupLevel3Data, fetchGroupLevel4Data } from '../../actions';
import styles from './GroupSetup.module.css';

class GroupSetup extends Component {
  constructor(props) {
    super(props);
    this.state = {
      selectedGroupLevel1: 0,
      selectedGroupLevel2: 0,
      selectedGroupLevel3: 0,
      selectedGroupLevel4: 0,
      selectedItem: null,
      modifyModalOpen: false,
      deleteModalOpen: false
    };
    this.renderGroupLevelCard = this.renderGroupLevelCard.bind(this);
    this.renderGroupLevel1Data = this.renderGroupLevel1Data.bind(this);
    this.renderGroupLevel2Data = this.renderGroupLevel2Data.bind(this);
    this.renderGroupLevel3Data = this.renderGroupLevel3Data.bind(this);
    this.renderGroupLevel4Data = this.renderGroupLevel4Data.bind(this);
    this.renderActions = this.renderActions.bind(this);
    this.renderModal = this.renderModal.bind(this);
  }

  async componentDidMount() {
    const level1Data = await this.props.fetchGroupLevel1Data(this.props.current_user.data.company_id);
    const level2Data = await this.props.fetchGroupLevel2Data(level1Data.payload[0].id);
    const level3Data = await this.props.fetchGroupLevel3Data(level2Data.payload[0].id);
    await this.props.fetchGroupLevel4Data(level3Data.payload[0].id);
    await this.props.fetchCompanyGroup(this.props.current_user.data.company_id);
  }

  renderGroupLevelCard() {
    const levels = Array(this.props.company_group.data.length).fill();
    return levels.map((_level, index) => (
      <div key={index + 1}>
        <Card
          hoverable={false}
          title={`Level ${index + 1}`}
          style={{ width: '20rem' }}
        >
          {this[`renderGroupLevel${index + 1}Data`]()}
        </Card>
        <p>{this.props.group_level[`level_${index + 1}_data`].length} item(s)</p>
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
            className={this.state.selectedGroupLevel1 === index ? `${styles.ListItem} ${styles.ActiveItem}` : styles.ListItem}
            onClick={async () => {
              this.setState({ selectedGroupLevel1: index, selectedGroupLevel2: 0, selectedGroupLevel3: 0, selectedGroupLevel4: 0 });
              const level2Data = await this.props.fetchGroupLevel2Data(item.id);
              const level3Data = await this.props.fetchGroupLevel3Data(level2Data.payload[0].id);
              await this.props.fetchGroupLevel4Data(level3Data.payload[0].id);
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
            className={this.state.selectedGroupLevel2 === index ? `${styles.ListItem} ${styles.ActiveItem}` : styles.ListItem}
            onClick={async () => {
              this.setState({ selectedGroupLevel2: index, selectedGroupLevel3: 0, selectedGroupLevel4: 0 });
              const level3Data = await this.props.fetchGroupLevel3Data(item.id);
              await this.props.fetchGroupLevel4Data(level3Data.payload[0].id);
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
            className={this.state.selectedGroupLevel3 === index ? `${styles.ListItem} ${styles.ActiveItem}` : styles.ListItem}
            onClick={async () => {
              this.setState({ selectedGroupLevel3: index, selectedGroupLevel4: 0 });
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
            className={this.state.selectedGroupLevel4 === index ? `${styles.ListItem} ${styles.ActiveItem}` : styles.ListItem}
            onClick={() => this.setState({ selectedGroupLevel4: index })}
          >
            <List.Item.Meta title={item.name} />
          </List.Item>
        )}
      />
    );
  }

  renderActions(level, index, item) {
    if (this.state[`selectedGroupLevel${level}`] === index) {
      return [
        <Button
          icon='edit'
          onClick={() => this.setState({ modifyModalOpen: true, selectedItem: { ...item, level } })}
        />,
        <Button
          icon='delete'
          type='danger'
          onClick={() => this.setState({ deleteModalOpen: true, selectedItem: { ...item, level } })}
        />
      ];
    }

    return null;
  }

  renderModal(type) {
    if (this.state.selectedItem) {
      const { level, name, id } = this.state.selectedItem;
      const parentId = `l${level - 1}_id`;
      const childrenData = this.props.group_level[`level_${level + 1}_data`];
      const parentData = this.props.group_level[`level_${level - 1}_data`]
        ? this.props.group_level[`level_${level - 1}_data`].filter(({ id }) => id === this.state.selectedItem[parentId])
        : [];

      return (
        <Modal
          title={type}
          visible={this.state[`${type}ModalOpen`]}
          okType={type === 'delete' ? 'danger' : 'primary'}
          okText={type === 'delete' ? 'Delete' : 'Save'}
          onOk={() => {
            if (type === 'modify') {
              console.log(`Modified item id: ${id} from table: groupl${level}`);
            } else {
              console.log(`Deleted item id: ${id} from table: groupl${level}`);
              childrenData.forEach(({ id }) => console.log(`Deleted children id: ${id} from table: groupl${level + 1}`));
            }
            this.setState({ [`${type}ModalOpen`]: false });
          }}
          onCancel={() => this.setState({ [`${type}ModalOpen`]: false })}
        >
          <p>Level: {level}</p>
          <p>Name: {name}</p>
          {childrenData.length === 0 ? null : (
            <ul style={{ padding: 0, listStylePosition: 'inside' }}>
              Children: {childrenData.map(({ id, name }) => <li key={id}>{name}</li>)}
            </ul>
          )}
          {parentData.length === 0 ? null : (
            <ul style={{ padding: 0, listStylePosition: 'inside' }}>
              Parent: {parentData.map(({ id, name }) => <li key={id}>{name}</li>)}
            </ul>
          )}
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
      </div>
    );
  }
}

function mapStateToProps({ current_user, company_group, group_level }) {
  return {
    current_user,
    company_group,
    group_level
  };
}

export default connect(mapStateToProps, { fetchCompanyGroup, fetchGroupLevel1Data, fetchGroupLevel2Data, fetchGroupLevel3Data, fetchGroupLevel4Data })(GroupSetup);