'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

import SmartToyIcon from '@esmalley/react-material-icons/SmartToy';
import AnalyticsIcon from '@esmalley/react-material-icons/Analytics';
import CheckCircleOutlineIcon from '@esmalley/react-material-icons/CheckCircleOutline';
import LaunchIcon from '@esmalley/react-material-icons/Launch';
import SportsBasketballIcon from '@esmalley/react-material-icons/SportsBasketball';
import DataObjectIcon from '@esmalley/react-material-icons/DataObject';
import ShowChartIcon from '@esmalley/react-material-icons/ShowChart';
import IntegrationInstructionsIcon from '@esmalley/react-material-icons/IntegrationInstructions';
import Billing from './Billing';
import ButtonSwitch from './ButtonSwitch';
import { Color, Style } from '@esmalley/ts-utils';
import { Columns, Paper, Typography, useTheme, useWindowDimensions } from '@esmalley/react-material-ui';

type priceOption = {
  code: string;
  name: string;
  description: string;
  price: number;
  type: string;
  price_description: string;
  features: string[];
  usage_limit?: string;
  /** What the monthly allowance buys in plain terms, since a token count means nothing to a buyer. */
  usage_example?: string;
  missing_features: string[];
  priceId?: string;
  disabled?: boolean;
}

const Pricing = ({ view }: { view: string | null; }) => {
  const { width } = useWindowDimensions();
  const router = useRouter();
  const theme = useTheme();
  const [billingOpen, setBillingOpen] = useState(false);
  const [selectedPricing, setSelectedPricing] = useState({});

  const leftSwitch = 'Projections';
  const rightSwitch = 'API';

  let s = leftSwitch;
  if (view === 'api') {
    s = rightSwitch;
  }

  const [selectedView, setSelectedView] = useState(s);

  const handleBilling = (priceOption: priceOption) => {
    setSelectedPricing(priceOption);
    setBillingOpen(true);
  };

  const handleBillingClose = () => {
    setBillingOpen(false);
  };

  const picksOptions: priceOption[] = [
    {
      code: 'picks_monthly',
      name: 'Monthly',
      description: '$5 USD per month for projections access',
      price: 5,
      type: 'picks',
      price_description: 'USD per month',
      features: [
        'Access statistical models',
        'Analysis tools',
        'Projected scores and margin',
      ],
      missing_features: ['API access'],
      priceId: process.env.NEXT_PUBLIC_ENV === 'dev' ? 'price_1NcziSDIZlrOiqc2TY4NEiXc' : 'price_1NczWWDIZlrOiqc2QdE6mTdf',
    },
    {
      code: 'picks_yearly',
      name: 'Yearly',
      description: '$20 USD per year for projections access',
      price: 20,
      type: 'picks',
      price_description: 'USD per year',
      features: [
        'Access statistical models',
        'Analysis tools',
        'Projected scores and margin',
      ],
      missing_features: ['API access'],
      priceId: process.env.NEXT_PUBLIC_ENV === 'dev' ? 'price_1NcziSDIZlrOiqc2A9maKQwi' : 'price_1NczWWDIZlrOiqc2pKPXv8aj',
    },
  ];

  const apiOptions: priceOption[] = [
    {
      code: 'api_trial',
      name: 'Trial',
      description: 'Free trial limited api access',
      price: 0,
      type: 'api',
      price_description: '',
      usage_limit: '500',
      usage_example: 'Enough to try single game, team and player lookups',
      features: ['Limited access', 'Scrambled data'],
      missing_features: ['Access to projections'],
    },
    {
      code: 'api_basic',
      name: 'Basic',
      description: '$25 USD per month for basic API access',
      price: 25,
      type: 'api',
      price_description: 'USD per month',
      usage_limit: '250,000',
      usage_example: '≈125 MB of data. Enough for a daily feed of one sport: every game, box score and rating',
      features: [
        'Access to projections',
        'CSV downloads',
        'Games / Teams / Players / Stats',
        'Live scores',
      ],
      disabled: false,
      missing_features: [],
      priceId: process.env.NEXT_PUBLIC_ENV === 'dev' ? 'price_1NehA8DIZlrOiqc2XVZLRjzc' : 'price_1NczfoDIZlrOiqc27QjIZfmt',
    },
    {
      code: 'api_pro',
      name: 'Pro',
      description: '$49 USD per month for pro API access',
      price: 49,
      type: 'api',
      price_description: 'USD per month',
      usage_limit: '1 Million',
      usage_example: '≈500 MB of data. Enough for a full season of games, box scores and player stats in both sports',
      features: [
        'Access to projections',
        'CSV downloads',
        'Games / Teams / Players / Stats',
        'Live scores',
      ],
      disabled: false,
      missing_features: [],
      priceId: process.env.NEXT_PUBLIC_ENV === 'dev' ? 'price_1NehA8DIZlrOiqc2zPZ8Ikaa' : 'price_1NczfoDIZlrOiqc2eH6dGdGK',
    },
    {
      code: 'api_elite',
      name: 'Elite',
      description: '$99 USD per month for elite API access',
      price: 99,
      type: 'api',
      price_description: 'USD per month',
      usage_limit: '4 Million',
      usage_example: '≈2 GB of data. Built for polling live scores all season',
      features: [
        'Access to projections',
        'CSV downloads',
        'Games / Teams / Players / Stats',
        'Live scores',
      ],
      disabled: true,
      missing_features: [],
      priceId: process.env.NEXT_PUBLIC_ENV === 'dev' ? 'price_1NqdsnDIZlrOiqc2Jr2BQJ9N' : 'price_1NqdqfDIZlrOiqc2w0H1MYrv',
    },
  ];

  const getPriceCard = (option: priceOption) => {
    const trial = (option.code === 'api_trial');
    const buttonColor = (option.disabled ? theme.grey[500] : theme.blue[700]);
    const textColor = Color.getTextColor('#ffffff', buttonColor);
    return (
      <div style = {{
        width: '100%',
        minWidth: 200,
        maxWidth: 320,
        margin: 10,
      }}>
        <Paper
          hover = {!option.disabled}
          style={{
            display: 'flex',
            flexDirection: 'column',
            textAlign: 'center',
            padding: 10,
            cursor: option.disabled ? 'initial' : 'pointer',
          }}
          onClick = {() => {
            if (option.disabled) {
              return;
            }
            handleBilling(option);
          }}
        >
          {option.disabled ? <Typography style = {{ color: theme.error.main }} type = 'h6'>Coming soon</Typography> : ''}
          <Typography style = {{ color: theme.text.secondary }} type = 'body1'>{option.name}</Typography>
          <Typography style = {{ color: theme.primary.main }} type = 'h3'><Typography style = {{ fontSize: 16, display: 'inline-block', color: theme.primary.main }} type='caption'>$</Typography>{option.price}</Typography>
          <Typography style = {{ color: theme.text.secondary }} type = 'caption'>{option.price_description}</Typography>
          {option.usage_limit ? <div><Typography style = {{ color: theme.primary.main, display: 'inline-block', marginRight: 2.5 }} type = 'caption'>{option.usage_limit}</Typography><Typography style = {{ color: theme.text.secondary, display: 'inline-block' }} type = 'caption'> usage tokens per month</Typography></div> : ''}
          {option.usage_example ? <Typography style = {{ color: theme.text.secondary, marginTop: 4 }} type = 'caption'>{option.usage_example}</Typography> : ''}
          {option.features.map((feature) => {
            return (
              <div key = {feature}>
                <hr />
                <Typography type = 'body2'>{feature}</Typography>
              </div>
            );
          })}
          {option.missing_features.map((missing) => {
            return (
              <div key = {missing}>
                <hr />
                <Typography style = {{ textDecoration: 'line-through', color: theme.text.secondary }} type = 'body2'>{missing}</Typography>
              </div>
            );
          })}
          <div style = {{
            width: '100%',
            marginTop: 10,
            backgroundColor: buttonColor,
            color: textColor,
            height: 30,
            borderRadius: 3,
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            fontSize: 14,
          }}>{trial ? 'Try now' : 'Subscribe'}</div>
        </Paper>
      </div>
    );
  };

  let breakPoint = 940;
  let numberOfColumns = apiOptions.length;

  if (width < breakPoint && numberOfColumns >= 4) {
    numberOfColumns = 2;
    breakPoint = 500;
  }

  const ulStyle = {
    padding: 0,
    margin: 0,
    listStyle: 'none',
  };

  const liStyle = {
    display: 'flex',
    alignItems: 'center',
    padding: '8px 0',
    gap: '16px',
  };

  const dividerStyle = {
    display: 'flex',
    alignItems: 'center',
    textAlign: 'center',
    margin: '8px 0',
    '::before': {
      content: '""',
      flex: 1,
      borderBottom: `1px solid ${theme.grey[(theme.mode === 'dark' ? 700 : 400)]}`,
    },
    '::after': {
      content: '""',
      flex: 1,
      borderBottom: `1px solid ${theme.grey[(theme.mode === 'dark' ? 700 : 400)]}`,
    },
  };


  return (
    <div>
      <Billing open = {billingOpen} closeHandler = {handleBillingClose} pricing = {selectedPricing} />
      <ButtonSwitch leftTitle={leftSwitch} rightTitle={rightSwitch} selected = {selectedView} handleClick={(e) => setSelectedView(e)} />
      {
      selectedView === leftSwitch ?
      <>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginTop: 8 }}>
          <Typography type='body1' style={{ maxWidth: '600px', margin: 'auto', color: theme.text.secondary }}>
            A win-probability model built on 20 seasons of college basketball and football — and published so you can check it.
          </Typography>
          <div style={{ maxWidth: '600px', margin: 0 }}>
            <ul className = {Style.getStyleClassName(ulStyle)}>
              <li className = {Style.getStyleClassName(liStyle)}>
                <div style = {{ flexShrink: 0 }}>
                  <SmartToyIcon style = {{ fontSize: 24, color: theme.primary.main }} />
                </div>
                <div style = {{ display: 'flex', flexDirection: 'column' }}>
                  <Typography type = 'subtitle1'>AI-Powered Statistical Models</Typography>
                  <Typography type = 'body2' style = {{ color: theme.text.secondary }}>Our algorithms are trained on historical datasets: 10+ years of 🏀 (75,000+ games) and 20+ years of 🏈 (20,000+ games).</Typography>
                </div>
              </li>
              <li className = {Style.getStyleClassName(liStyle)}>
                <div style = {{ flexShrink: 0 }}>
                  <AnalyticsIcon style = {{ fontSize: 24, color: theme.primary.main }} />
                </div>
                <div style = {{ display: 'flex', flexDirection: 'column' }}>
                  <Typography type = 'subtitle1'>Daily Game Projections</Typography>
                  <Typography type = 'body2' style = {{ color: theme.text.secondary }}>Win probability and a projected score for every scheduled college basketball and football game, updated daily.</Typography>
                </div>
              </li>
              <li className = {Style.getStyleClassName(liStyle)}>
                <div style = {{ flexShrink: 0 }}>
                  <CheckCircleOutlineIcon style = {{ fontSize: 24, color: theme.primary.main }} />
                </div>
                <div style = {{ display: 'flex', flexDirection: 'column' }}>
                  <Typography type = 'subtitle1'>Proven & Transparent</Typography>
                  <Typography type = 'body2' style = {{ color: theme.text.secondary }}>
                    Our live accuracy page breaks every projection down by confidence band, and by season, month, week and day: {' '}
                      <a style={{ cursor: 'pointer', color: theme.link.primary }} onClick={(e) => { e.preventDefault(); router.push('/cbb/projections?view=stats'); }} href='/cbb/projections?view=stats'>
                        CBB accuracy
                      </a>
                      {' '} or {' '}
                      <a style={{ cursor: 'pointer', color: theme.link.primary }} onClick={(e) => { e.preventDefault(); router.push('/cfb/projections?view=stats'); }} href='/cfb/projections?view=stats'>
                        CFB accuracy
                      </a>.
                  </Typography>
                </div>
              </li>
            </ul>
          </div>
        </div>
        <div className = {Style.getStyleClassName(dividerStyle)}>
          <Typography type="h5" style = {{ margin: '0px 5px' }}>Choose Your Plan</Typography>
        </div>
        <Columns style = {{ maxWidth: 1200, margin: 'auto', justifyItems: 'center', alignItems: (width > breakPoint ? 'self-start' : 'center') }} breakPoint={breakPoint}>
          {picksOptions.map((option) => {
            return getPriceCard(option);
          })}
        </Columns>
      </> :
      <>
        <Typography style = {{ textAlign: 'center', margin: '10px 0px' }} type='h5'>API access <sup style = {{ fontSize: '14px' }}>beta</sup></Typography>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginTop: 8 }}>
          <Typography type='body1' style={{ maxWidth: '600px', margin: 'auto', color: theme.text.secondary }}>
            One API for both sports: live scores, box scores, computed advanced stats, elo ratings and the same projections.
          </Typography>
          <div style={{ maxWidth: '600px', margin: 0 }}>
            <ul className = {Style.getStyleClassName(ulStyle)}>
              <li className = {Style.getStyleClassName(liStyle)}>
                <div style = {{ flexShrink: 0 }}>
                  <DataObjectIcon style = {{ fontSize: 24, color: theme.primary.main }} />
                </div>
                <div style = {{ display: 'flex', flexDirection: 'column' }}>
                  <Typography type = 'subtitle1'>Flexible & Powerful Data</Typography>
                  <Typography type = 'body2' style = {{ color: theme.text.secondary }}>Access comprehensive data for games, teams, players, stats, live scores, and our model-based projections.</Typography>
                </div>
              </li>
              <li className = {Style.getStyleClassName(liStyle)}>
                <div style = {{ flexShrink: 0 }}>
                  <ShowChartIcon style = {{ fontSize: 24, color: theme.primary.main }} />
                </div>
                <div style = {{ display: 'flex', flexDirection: 'column' }}>
                  <Typography type = 'subtitle1'>Live Scores & Box Scores</Typography>
                  <Typography type = 'body2' style = {{ color: theme.text.secondary }}>Up-to-the-minute scores and full team and player box scores for every game, ready for real-time applications.</Typography>
                </div>
              </li>
              <li className = {Style.getStyleClassName(liStyle)}>
                <div style = {{ flexShrink: 0 }}>
                  <SportsBasketballIcon style = {{ fontSize: 24, color: theme.primary.main }} />
                </div>
                <div style = {{ display: 'flex', flexDirection: 'column' }}>
                  <Typography type = 'subtitle1'>Sports supported</Typography>
                  <Typography type = 'body2' style = {{ color: theme.text.secondary }}>College football</Typography>
                  <Typography type = 'body2' style = {{ color: theme.text.secondary }}>College basketball (mens)</Typography>
                </div>
              </li>
              <li className = {Style.getStyleClassName(liStyle)}>
                <div style = {{ flexShrink: 0 }}>
                  <IntegrationInstructionsIcon style = {{ fontSize: 24, color: theme.primary.main }} />
                </div>
                <div style = {{ display: 'flex', flexDirection: 'column' }}>
                  <Typography type = 'subtitle1'>Simple & Fast Integration</Typography>
                  <Typography type = 'body2' style = {{ color: theme.text.secondary }}>
                    Start building in minutes. Read our {' '}
                      <a
                        style={{ cursor: 'pointer', color: theme.link.primary }}
                        onClick={(e) => { e.preventDefault(); window.open('https://docs.srating.io/', '_blank'); }}
                        href='https://docs.srating.io/'
                        target="_blank"
                        rel="noopener noreferrer"
                      >API Documentation</a>
                      {' '} and try it free.
                  </Typography>
                </div>
              </li>
              <li className = {Style.getStyleClassName(liStyle)}>
                <div style = {{ flexShrink: 0 }}>
                  <SmartToyIcon style = {{ fontSize: 24, color: theme.primary.main }} />
                </div>
                <div style = {{ display: 'flex', flexDirection: 'column' }}>
                  <Typography type = 'subtitle1'>Or just ask your AI assistant</Typography>
                  <Typography type = 'body2' style = {{ color: theme.text.secondary }}>
                    Claude, ChatGPT and Codex can look up srating.io data through our free MCP server, no key needed.{' '}
                      <a
                        style={{ cursor: 'pointer', color: theme.link.primary }}
                        onClick={(e) => { e.preventDefault(); router.push('/ai'); }}
                        href='/ai'
                      >Set it up</a>
                  </Typography>
                </div>
              </li>
            </ul>
          </div>
        </div>
        <div className = {Style.getStyleClassName(dividerStyle)}>
          <Typography type="h5" style = {{ margin: '0px 5px' }}>Choose Your Plan</Typography>
        </div>
        <Columns numberOfColumns={numberOfColumns} style = {{ maxWidth: 1200, margin: 'auto', justifyItems: 'center', alignItems: (width > breakPoint ? 'self-start' : 'center') }} breakPoint={breakPoint}>
          {apiOptions.map((option) => {
            return getPriceCard(option);
          })}
        </Columns>
        <div style = {{ maxWidth: 600, margin: '16px auto 0px auto', padding: '0px 16px' }}>
          <Typography type = 'subtitle1'>How usage works</Typography>
          <Typography type = 'body2' style = {{ color: theme.text.secondary }}>
            You pay for the data a request returns, not the number of calls: 1 usage token per 500 bytes, with a 1 token minimum.
            Looking up a single game or team costs 1 token, a full Saturday of college basketball scores about 1,000, and every game of a basketball season about 13,000.
            Usage resets on the 1st of each month.{' '}
            <a
              style={{ cursor: 'pointer', color: theme.link.primary }}
              onClick={(e) => { e.preventDefault(); window.open('https://docs.srating.io/tokens#what-a-month-buys', '_blank'); }}
              href='https://docs.srating.io/tokens#what-a-month-buys'
              target="_blank"
              rel="noopener noreferrer"
            >See what a month buys</a>
          </Typography>
        </div>
      </>
      }
    </div>
  );
};

export default Pricing;
