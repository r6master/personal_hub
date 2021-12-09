import React, { useEffect, useState } from "react"
import { useDispatch, useSelector } from "react-redux"
import { fetchCompanyList, fetchSystemUsageData } from "../../actions";
import CompanyFilterDropdown from "../CompanyFilterDropdown";
import Typography from '@mui/material/Typography';
import Loader from "../Loader";
import { BorderLinearProgress, BorderLinearProgressRed, StatInfo, UsageDatePicker, UsageLabel, UsagePercent } from "./UsageStyles";
import styles from './Usage.module.css'
import {  TextField } from "@mui/material";
import AdapterDateFns from '@mui/lab/AdapterDateFns';
import LocalizationProvider from '@mui/lab/LocalizationProvider';
import DesktopDatePicker from '@mui/lab/DesktopDatePicker';
import { getDaysInMonth } from "date-fns";
import UsageBarChart from "./UsageBarChart";
import 'chart.js/auto';

// mock data //
const bar_type = {
    storage:{current: (201990338/(1024**3)).toFixed(2) ,max:10},
    streaming:{current: Math.floor(Math.random()*100),max:100},
    guide:{current:20,max:100},
    user:{current: 100,max:100},
}

const chart_type = {
    space: [{day:1,users:7},{day:2,users:5},{day:9,users:5},{day:15,users:2},{day:23,users:10},{day:28,users:8}],
    user: [{day:1,users:7},{day:2,users:5},{day:9,users:5},{day:15,users:2},{day:23,users:10},{day:28,users:8}]
}
//

const CompanyUsage = () => {
    const dispatch = useDispatch()
    const companyList = useSelector(state => state.companies.data);
    const currentUser = useSelector(state => state.current_user.data);
    const systemUsage = useSelector(state => state.system_usage.data);


    const [spaceDate, setSpaceDate] = useState(new Date())
    const [userDate, setUserDate] = useState(new Date())

    const handleSpaceDateChange = (newValue) => {
        setSpaceDate(newValue)
      };
    const handleUserDateChange = (newValue) => {
        setUserDate(newValue)
      };



const handleSelect = id => dispatch(fetchSystemUsageData(id,null))

useEffect(()=>{
    const fetchData = async () => {
        if(!currentUser) return;
        if(currentUser.is_system_admin){
            const request = await dispatch(fetchCompanyList()) ;
            if(request.length > 0){
                await dispatch(fetchSystemUsageData(request[0].id,null,new Date().getFullYear(),new Date().getMonth()+1))
            } else {
                await dispatch(fetchSystemUsageData(currentUser.company_id,null,new Date().getFullYear(),new Date().getMonth+1))
            }
        } 
    }
    fetchData()
},[dispatch,currentUser])

useEffect(()=>{
    console.log(systemUsage)
},[systemUsage])

return (
    <div className={styles.Container}>
        {currentUser.is_system_admin && !companyList.length ? (
           <Loader delay={1000} height='100%' tip=''/> 
        ): (
            <>
            <CompanyFilterDropdown companyList={companyList} onSelect={handleSelect}/>
            {Object.keys(bar_type).map((item,index)=>{
                const getLabel = () => {
                    if (item === 'storage') {
                      return `Storage`;
                    } else if (item === 'streaming') {
                      return `Streaming`;
                    } else if (item === 'guide'){
                        return `Guide`
                    }else {
                      return `User`
                  }
                };
                const getPercentage = () => {
                    if(item === 'storage'){
                        return (`${(bar_type[item].current/10) * 100}% (${bar_type[item].current}GB of ${bar_type[item].max}) used`);
                    } else if (item === 'streaming'){
                        return (`${(bar_type[item].current/100) * 100}% (${bar_type[item].current}min of ${bar_type[item].max}) used`);
                    } else if (item === 'guide'){
                        return (`${(bar_type[item].current/100) * 100}% (${bar_type[item].current}ea of ${bar_type[item].max}) used`);
                    } else {
                        return (`${(bar_type[item].current/100) * 100}% (${bar_type[item].current}ea of ${bar_type[item].max}) used`);
                    }
                }
                return (<div className={styles.ProgressContainer} key={index}>
                    <Typography variant='h6' style={UsageLabel}>{getLabel()}</Typography>
                    {bar_type[item].current < 80 
                    ? <BorderLinearProgress variant="determinate" value={bar_type[item].current}/> 
                    :<BorderLinearProgressRed variant="determinate" value={bar_type[item].current} />
                }
                   <Typography variant='caption' style={UsagePercent}>{getPercentage()}</Typography>
                </div>)
            })}

        <LocalizationProvider dateAdapter={AdapterDateFns}>  
            {Object.keys(chart_type).map((item,index)=> {
                const getLabel = () => {
                    if (item === 'space') {
                      return `Space`;
                    } else {
                      return `User`
                  }
                };
                
                const getStatInfo = () => {
                    const currentStreaming = bar_type.streaming.current
                    const currentUsers = bar_type.user.current
                    if(item === 'space') {
                       const totalSpaces = chart_type[item].reduce((acc,cur)=>{return acc + cur.users},0)
                        return `opened: ${totalSpaces} times, average duration : ${(currentStreaming/totalSpaces).toFixed()}min/space`
                    } else {
                       const totalUsers = chart_type[item].reduce((acc,cur)=>{return acc + cur.users},0)
                        return `total: ${totalUsers} users, average users : ${(currentUsers/getDaysInMonth(userDate)).toFixed()}/day`
                    }
                }

                return (
                    <div className={styles.ChartContainer} key={index}>
                        <div className={styles.ChartHeader}>
                            <Typography variant='h6' style={UsageLabel}>{getLabel()}</Typography>
                            <DesktopDatePicker
                                label="Date"
                                views={['month','year']}
                                value={item==='space' ? spaceDate : userDate}
                                inputFormat='yyyy-MM'
                                onChange={item==='space' ? handleSpaceDateChange : handleUserDateChange}
                                renderInput={(params) => <TextField {...params} />}
                            />
                            <Typography style={StatInfo} >{getStatInfo()}</Typography>
                        </div>
                        <div className={styles.Chart}>
                            <UsageBarChart 
                                dataTitle={item} 
                                month={item==='space' ? getDaysInMonth(spaceDate) : getDaysInMonth(userDate)} 
                                usageStats={chart_type[item]}
                            />
                        </div>
                    </div>
                )
            })}
            </LocalizationProvider>
            </>
        )}
    </div>
)

}

export default CompanyUsage

