import React, { Component } from 'react';
import { Breadcrumb, Form, Result, Select } from 'antd';
import Loader from '../Loader';
import styles from './GroupLevelDropdownWrapper.module.css';

const { Option } = Select;

class GroupLevelDropdownWrapper extends Component {
  onSelectChange(id, level, item) {
    if (this.props.onSelect) {
      return this.props.onSelect(id, level, item);
    }
  }

  renderDropdown() {
    return this.props.companyGroup.data.map(({ level, name }) => (
      <div className={styles.Dropdown} key={level}>
        <h1>
          Level {level} {name}
        </h1>
        <Select
          className={styles.Input}
          value={
            this.props[`selectedGroupLevel${level}Item`]
              ? this.props[`selectedGroupLevel${level}Item`].name
              : `Select a(n) ${name}`
          }
          onChange={(id, option) =>
            this.onSelectChange(id, option.props.level, option.props.data)
          }
        >
          {this.props.groupLevel[`level_${level}_data`].map(
            ({ description, id, level, name, parent_id }) => (
              <Option
                data={{ description, id, level, name, parent_id }}
                key={id}
                level={level}
              >
                {name}
              </Option>
            )
          )}
        </Select>
      </div>
    ));
  }

  renderGroupLevelDetail() {
    const {
      selectedGroupLevel1Item,
      selectedGroupLevel2Item,
      selectedGroupLevel3Item,
      selectedGroupLevel4Item,
    } = this.props;
    const style = { height: this.props.height };
    return (
      <div style={style}>
        <Form.Item label='Group Info'>
          <Breadcrumb separator='>'>
            <Breadcrumb.Item>{selectedGroupLevel1Item?.name}</Breadcrumb.Item>
            <Breadcrumb.Item>{selectedGroupLevel2Item?.name}</Breadcrumb.Item>
            <Breadcrumb.Item>{selectedGroupLevel3Item?.name}</Breadcrumb.Item>
            <Breadcrumb.Item>{selectedGroupLevel4Item?.name}</Breadcrumb.Item>
          </Breadcrumb>
        </Form.Item>
        {this.props.children}
      </div>
    );
  }

  render() {
    const { data, is_fetching } = this.props.companyGroup;
    if (is_fetching) {
      return (
        <Loader
          height='90vh'
          delay={1000}
          tip='Please wait while fetching the data...'
        />
      );
    }

    if (is_fetching === false && data.length === 0) {
      return (
        <Result
          className={styles.NoGroupResult}
          status='warning'
          title='Company group has not been set up. Please create at least one group for this company.'
        />
      );
    }

    return (
      <React.Fragment>
        <div className={styles.DropdownContainer}>{this.renderDropdown()}</div>
        {this.props.selectedGroupLevelItem.id && this.renderGroupLevelDetail()}
      </React.Fragment>
    );
  }
}

export default GroupLevelDropdownWrapper;
