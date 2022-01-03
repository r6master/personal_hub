import React, { useEffect, useState } from "react"
import { useDispatch, useSelector } from "react-redux"
import { fetchCompanyList, fetchMonthlyUsageData } from "../../../../actions";
import CompanyFilterDropdown from "../../../CompanyFilterDropdown";
import Typography from '@mui/material/Typography';
import Loader from "../../../Loader";
import { BorderLinearProgress, BorderLinearProgressRed, StatInfo, UsageDatePicker, UsageLabel, UsagePercent } from "../../Style/OrganizationStyle";
import styles from '../../Style/Organization.module.css'
import {  TextField } from "@mui/material";
import AdapterDateFns from '@mui/lab/AdapterDateFns';
import LocalizationProvider from '@mui/lab/LocalizationProvider';
import DesktopDatePicker from '@mui/lab/DesktopDatePicker';
import { getDaysInMonth } from "date-fns";
import UsageBarChart from "./UsageBarChart";
import 'chart.js/auto';

const CompanyUsage = () => {
    const dispatch = useDispatch()
    const companyList = useSelector(state => state.companies.data);
    const currentUser = useSelector(state => state.current_user.data);
    const monthlyUsage = useSelector(state => state.monthly_usage.data)
    // const systemUsage = useSelector(state => state.system_usage.data);

    const [date, setDate] = useState(new Date())
    const [companyId, setCompanyId] = useState("")

    const year = new Date().getFullYear()
    const month = new Date().getMonth()+1

    const handleDateChange = async (newValue) => {
        setDate(newValue)
        if(currentUser.is_system_admin){
            const request = await dispatch(fetchCompanyList()) ;
            if(request.length > 0){
                await dispatch(fetchMonthlyUsageData(companyId,null, new Date(newValue).getFullYear(),  new Date(newValue).getMonth()+1))
            } 
        } else {
            await dispatch(fetchMonthlyUsageData(currentUser.company_id,null,new Date(newValue).getFullYear(),  new Date(newValue).getMonth()+1))
        }
      };


const handleSelect = id => {
    setCompanyId(id)
    dispatch(fetchMonthlyUsageData(id,null, new Date(date).getFullYear(),  new Date(date).getMonth()+1))
}

useEffect(()=>{
    const fetchData = async () => {
        if(!currentUser) return;
        if(currentUser.is_system_admin){
            const request = await dispatch(fetchCompanyList()) ;
            
            if(request.length > 0){
                await dispatch(fetchMonthlyUsageData(request[0].id,null, year,  month))
                setCompanyId(request[0].id)
            } 
        }else {
                await dispatch(fetchMonthlyUsageData(currentUser.company_id,null,year, month))
            }
        } 
    
    fetchData()
},[dispatch,currentUser])

return (
    <div className={styles.Container}>
        {currentUser.is_system_admin && !companyList.length ? (
            <Loader delay={1000} height='100%' tip=''/> 
            ): (
                <>
            <CompanyFilterDropdown companyList={companyList} onSelect={handleSelect}/>
            <LocalizationProvider dateAdapter={AdapterDateFns}>  
                <DesktopDatePicker
                    label="Date"
                    views={['month','year']}
                    value={date}
                    inputFormat='yyyy-MM'
                    onChange={handleDateChange}
                    renderInput={(params) => <TextField {...params} size='small' style={UsageDatePicker} />}
                />
            </LocalizationProvider>
            {Object.keys(monthlyUsage.bar_type).map((item,index)=>{
                const bar_type = monthlyUsage.bar_type
                const maxUsage = parseInt(bar_type[item].max)
                const currentUsage = parseInt(bar_type[item].current)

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
                        if(typeof bar_type[item].current !== "string"){
                            return (`0% (0GB of ${bar_type[item].max/1000}GB) used`)
                        } else{
                        return (`${(currentUsage/(bar_type[item].max)).toFixed(2) * 100}% (${(currentUsage/1000).toFixed(2)}GB of ${maxUsage/1000}GB) used`);
                    }
                    } else if (item === 'streaming'){
                        if(typeof bar_type[item].current !=='string'){
                           return (`0% (0min of ${maxUsage/1000}min) used`)
                        } else{
                        return (`${((currentUsage/maxUsage) * 100).toFixed()}% (${(currentUsage)}min of ${maxUsage}) used`);
                    }
                    } else if (item === 'guide'){
                        return (`${(currentUsage/maxUsage) * 100}% (${currentUsage}ea of ${maxUsage}) used`);
                    } else {
                        return (`${(currentUsage/maxUsage) * 100}% (${currentUsage}ea of ${maxUsage}) used`);
                    }
                }
               
                return (<div className={styles.ProgressContainer} key={index}>
                    <Typography variant='h6' style={UsageLabel}>{getLabel()}</Typography>
                    
                    {((currentUsage/maxUsage) * 100).toFixed() < 80 
                    ? <BorderLinearProgress variant="determinate" value={((currentUsage/maxUsage) * 100).toFixed()}/> 
                    :<BorderLinearProgressRed variant="determinate" value={((currentUsage/maxUsage) * 100).toFixed() >= 100 ? 100 : ((currentUsage/maxUsage) * 100).toFixed() } />
                }
                   <Typography variant='caption' style={UsagePercent}>{getPercentage()}</Typography>
                </div>)
            })}

        
            {Object.keys(monthlyUsage.chart_type).map((item,index)=> {
                const chart_type = monthlyUsage.chart_type
                const getLabel = () => {
                    if (item === 'space') {
                      return `Space`;
                    } else {
                      return `User`
                  }
                };
              
                const getStatInfo = () => {
                    const currentStreaming = monthlyUsage.bar_type.streaming.current
                    const currentUsers = monthlyUsage.bar_type.user.current
               
                    if(item === 'space' ) {
                       const totalSpaces = chart_type[item].reduce((acc,cur)=>{return acc + parseInt(cur.users)},0)
                       if(totalSpaces){
                        return `opened: ${totalSpaces} times, average duration: ${(currentStreaming/totalSpaces).toFixed()}min/space`
                        } else {
                            return `opened: 0 times, average duration: 0min/space`
                        }
                    } else if(item==='user' ) {
                       const totalUsers = chart_type[item].reduce((acc,cur)=>{return acc + parseInt(cur.users)},0)
                       if(totalUsers){
                        return `total: ${totalUsers} users, average users: ${(currentUsers/getDaysInMonth(date)).toFixed()}/day`
                        } else {
                            return `total: 0 users, average users: 0/day`
                        }
                    }
            
                }
         
                return (
                    <div className={styles.ChartContainer} key={index}>
                        <div className={styles.ChartHeader}>
                            <Typography variant='h6' style={UsageLabel}>{getLabel()}</Typography>
                            <Typography style={StatInfo} >{getStatInfo()}</Typography>
                        </div>
                        <div className={styles.Chart}>
                            <UsageBarChart 
                                dataTitle={item} 
                                month={getDaysInMonth(date)} 
                                monthlyData={chart_type[item].length === 0 ? [{}] : chart_type[item]}
                            />
                        </div>
                    </div>
                )
            })
            }
            </>
        )}
    </div>
)
}

export default CompanyUsage

