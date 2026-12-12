'use client'

import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/kino/breadcrumb'
import { Card, CardHeader, CardTitle } from '@/components/kino/card'

export function Breadcrumb1() {
  return (
    <Card className='w-full max-w-md'>
      <CardHeader>
        <Breadcrumb className='-ms-[calc(var(--control-padding)*0.8)]'>
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink href='/'>Kino</BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbLink href='/checkout'>Checkout</BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage>CHK-142</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
        <CardTitle>Visa cards fail at checkout</CardTitle>
      </CardHeader>
    </Card>
  )
}