# Column Mapping Reference

## Your Spreadsheet Columns → Database Fields

### Agent Collection
- **Your Column**: `agent` → **Database Field**: `agentName`

### User Collection  
- **Your Column**: `firstname` → **Database Field**: `firstName`
- **Your Column**: `email` → **Database Field**: `email`
- **Your Column**: `phone` → **Database Field**: `phone`
- **Your Column**: `address` → **Database Field**: `address`
- **Your Column**: `state` → **Database Field**: `state`
- **Your Column**: `zip` → **Database Field**: `zip`
- **Your Column**: `dob` → **Database Field**: `dob`
- **Your Column**: `gender` → **Database Field**: `gender`
- **Your Column**: `userType` → **Database Field**: `userType`

### Account Collection
- **Your Column**: `account_n` → **Database Field**: `accountName`

### PolicyCategory Collection
- **Your Column**: `category_` → **Database Field**: `category_name`

### PolicyCarrier Collection
- **Your Column**: `company_` → **Database Field**: `company_name`

### Policy Collection
- **Your Column**: `policy_num` → **Database Field**: `policy_number`
- **Your Column**: `policy_sta` → **Database Field**: `policy_start_date`
- **Your Column**: `policy_enc` → **Database Field**: `policy_end_date`

## Additional Columns (Not Mapped)
These columns from your spreadsheet are available but not currently mapped to database fields:
- `userType`
- `policy_mo`
- `producer`
- `premium_` (2 columns)
- `policy_typ`
- `csr`
- `city`
- `account_t`
- `primary`
- `Applicant`
- `agency_id`
- `hasActive`
- `ClientPolicy`

## Notes
- All date fields are automatically converted to Date objects
- Email is used as unique identifier for users
- Policy numbers are used as unique identifiers for policies
- The system will create relationships between all entities automatically
