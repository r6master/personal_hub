import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchCompanyList, fetchSystemUsageData } from '../../actions';
import CompanyFilterDropdown from '../CompanyFilterDropdown';
import Loader from '../Loader';
import withAdmin from '../../hocs/withAdmin';

const Usage = () => {
  const dispatch = useDispatch();
  const companyList = useSelector(state => state.companies.data);
  const currentUser = useSelector(state => state.current_user.data);
  const systemUsage = useSelector(state => state.system_usage);

  const handleSelect = value => {
    console.log(value);
  };

  const renderLoader = () => <Loader delay={1000} height='100%' tip='' />;

  const renderContent = () => (
    <React.Fragment>
      <CompanyFilterDropdown
        companyList={companyList}
        onSelect={handleSelect}
      />
    </React.Fragment>
  );

  useEffect(() => {
    async function fetchData() {
      if (currentUser.is_system_admin) {
        const request = await dispatch(fetchCompanyList());
        if (request.length > 0) {
          dispatch(fetchSystemUsageData(request[0].id));
        }
      } else {
        dispatch(fetchSystemUsageData(currentUser.company_id));
      }
    }

    fetchData();
  }, [dispatch, currentUser]);
  console.log(systemUsage);
  return (
    <div>
      {currentUser.is_system_admin && !companyList.length
        ? renderLoader()
        : renderContent()}
    </div>
  );
};

export default withAdmin(Usage);
