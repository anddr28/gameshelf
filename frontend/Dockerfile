FROM node:22-alpine

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY . .

# Адрес API вшивается в сборку, поэтому передаём его на этапе build
ARG VITE_API_URL=http://localhost:8000/api
ENV VITE_API_URL=$VITE_API_URL
RUN npm run build

EXPOSE 3000

CMD ["npm", "run", "preview"]
