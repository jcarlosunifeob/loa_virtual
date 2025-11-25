#!/bin/sh
# default API URL (backend) if API_BASE not provided
: "${API_BASE:=https://backend-app.redisland-5e72f181.brazilsouth.azurecontainerapps.io/api}"
# replace placeholder in app.js with the runtime API_BASE
sed -i "s|__API_BASE__|$API_BASE|g" /usr/share/nginx/html/app.js
# start nginx
nginx -g 'daemon off;'


