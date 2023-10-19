CREATE OR REPLACE FUNCTION public.get_accessible_bundle_list(in_user_id uuid)
 RETURNS TABLE(id uuid, type character varying, title character varying, description character varying, thumbnail_url character varying, creator_id uuid, first_name character varying, last_name character varying, profile_url character varying, time_created timestamp with time zone, time_updated timestamp with time zone, privacy_level character varying, company_id uuid, company_name character varying)
 LANGUAGE plpgsql
AS $function$
DECLARE
    is_system_admin BOOL;
    is_company_admin BOOL;
	user_company_id uuid;
	public_level uuid;
	company_level uuid;
	group_level uuid;
	private_level uuid;
BEGIN
	-- check user level
	SELECT INTO is_system_admin, is_company_admin, user_company_id
	US.is_system_admin, US.is_company_admin, US.company_id
	FROM users AS US
	WHERE US.id = in_user_id;
	-- get privacy level ids
	SELECT INTO public_level
	PLP.id 
	FROM privacy_level AS PLP
	WHERE upper(level) = 'PUBLIC';
	SELECT INTO company_level
	PLC.id 
	FROM privacy_level AS PLC
	WHERE upper(level) = 'COMPANY';
	SELECT INTO group_level
	PLG.id 
	FROM privacy_level AS PLG
	WHERE upper(level) = 'GROUP';
	SELECT INTO private_level
	VLG.id 
	FROM privacy_level AS VLG
	WHERE upper(level) = 'PRIVATE';

	-- system admin : all resources
	IF is_system_admin			
	THEN
	RAISE NOTICE 'system admin menu'; 
	RETURN QUERY
		SELECT 
			BC.id, CT.name AS type, BC.title, BC.description, BC.thumbnail_url, BC.creator_id, US.first_name, US.last_name, US.profile_url,
			BC.time_created, BC.time_updated, PL.level AS privacy_level, CP.id AS company_id, CP.name AS company_name
		FROM bundle_content AS BC
		JOIN content_type AS CT
			ON CT.id = BC.type
		JOIN users AS US
			ON US.id = BC.creator_id
		JOIN privacy_level AS PL
			ON PL.id = BC.privacy_level
		JOIN company AS CP
			ON CP.id = BC.company_id;
	-- company admin : public resources, ALL company resources, private resources
	ELSIF is_company_admin
	THEN
	RAISE NOTICE 'company admin menu'; 
	RETURN QUERY
		SELECT 
			BC.id, CT.name AS type, BC.title, BC.description, BC.thumbnail_url, BC.creator_id, US.first_name, US.last_name, US.profile_url,
			BC.time_created, BC.time_updated, PL.level AS privacy_level, CP.id AS company_id, CP.name AS company_name
		FROM bundle_content AS BC
		JOIN content_type AS CT
			ON CT.id = BC.type
		JOIN users AS US
			ON US.id = BC.creator_id
		JOIN privacy_level AS PL
			ON PL.id = BC.privacy_level
		JOIN company AS CP
			ON CP.id = BC.company_id
		WHERE 
			--public이거나
			BC.privacy_level = public_level	
			--company or group 이고 같은 회사이거나
			OR (BC.privacy_level != private_level AND BC.company_id = user_company_id)
			--내가 만든 자료이거나
			OR BC.creator_id = in_user_id;
	ELSIF user_company_id IS NOT NULL
	THEN 
	RAISE NOTICE 'company uesr menu'; 
	RETURN QUERY
		SELECT 
			BC.id, CT.name AS type, BC.title, BC.description, BC.thumbnail_url, BC.creator_id, US.first_name, US.last_name, US.profile_url,
			BC.time_created, BC.time_updated, PL.level AS privacy_level, CP.id AS company_id, CP.name AS company_name
		FROM bundle_content AS BC
		JOIN content_type AS CT
			ON CT.id = BC.type
		JOIN users AS US
			ON US.id = BC.creator_id
		JOIN privacy_level AS PL
			ON PL.id = BC.privacy_level
		JOIN company AS CP
			ON CP.id = BC.company_id
		WHERE 
			--public이거나
			BC.privacy_level = public_level
			--내가 만들거나
			OR BC.creator_id = in_user_id
			-- privacy level : group
			OR BC.id IN (
				SELECT RG.resource_id
				FROM resource_group AS RG
				JOIN user_group AS UG
					ON RG.group_id = UG.group_id
				WHERE UG.user_id = in_user_id
			) 
			-- privacy level : company
			OR (BC.privacy_level = company_level AND BC.company_id = user_company_id);
	ELSE
	-- no company user : public resources, private resources
	RAISE NOTICE 'no company uesr menu'; 
	RETURN QUERY
		SELECT 
			BC.id, CT.name AS type, BC.title, BC.description, BC.thumbnail_url, BC.creator_id, US.first_name, US.last_name, US.profile_url,
			BC.time_created, BC.time_updated, PL.level AS privacy_level, null::uuid AS company_id, null::varchar AS company_name
		FROM bundle_content AS BC
		JOIN content_type AS CT
			ON CT.id = BC.type
		JOIN users AS US
			ON US.id = BC.creator_id
		JOIN privacy_level AS PL
			ON PL.id = BC.privacy_level
		WHERE 
			--public이거나
			BC.privacy_level = public_level	
			--내가 만든 자료이거나
			OR (BC.privacy_level = private_level AND BC.creator_id = in_user_id);
	END IF;
END;
$function$
